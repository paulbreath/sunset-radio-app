import { useState, useEffect } from "react";
import { Text, View, TextInput, FlatList, ActivityIndicator, Platform, Pressable } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { StationCard } from "@/components/station-card";
import { Toast } from "@/components/toast";
import { getPopularStations, searchStations, POPULAR_COUNTRIES } from "@/lib/radio-api";
import { getFavoriteIds } from "@/lib/favorites";
import { useRouter, useLocalSearchParams } from "expo-router";
import type { RadioStation } from "@/types/radio";

export default function HomeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    categoryId?: string;
    categoryName?: string;
    tags?: string;
    countryCode?: string;
    countryName?: string;
  }>();
  
  const [stations, setStations] = useState<RadioStation[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<string | null>(params.countryCode || null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(params.categoryName || null);
  const [selectedTags, setSelectedTags] = useState<string[]>(
    params.tags ? JSON.parse(params.tags) : []
  );
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info"; visible: boolean }>({ 
    message: "", 
    type: "info", 
    visible: false 
  });

  // 加载电台列表
  useEffect(() => {
    loadStations();
    loadFavorites();
  }, [selectedCountry]);

  const loadStations = async () => {
    setLoading(true);
    try {
      let result: RadioStation[];
      
      // 根据分类和国家筛选
      if (selectedTags.length > 0 || selectedCountry) {
        const filters: any = {};
        if (selectedCountry) {
          filters.country = selectedCountry;
        }
        if (selectedTags.length > 0) {
          filters.tag = selectedTags[0]; // 使用第一个tag
        }
        result = await searchStations(filters, 50);
      } else {
        result = await getPopularStations(50);
      }
      
      setStations(result);
    } catch (error) {
      console.error("Error loading stations:", error);
      setToast({ message: "加载电台失败，请检查网络连接", type: "error", visible: true });
    } finally {
      setLoading(false);
    }
  };

  const loadFavorites = async () => {
    const ids = await getFavoriteIds();
    setFavoriteIds(ids);
  };

  // 搜索
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadStations();
      return;
    }

    setLoading(true);
    try {
      const result = await searchStations({ name: searchQuery }, 50);
      setStations(result);
      if (result.length === 0) {
        setToast({ message: "没有找到相关电台", type: "info", visible: true });
      }
    } catch (error) {
      console.error("Error searching:", error);
      setToast({ message: "搜索失败，请重试", type: "error", visible: true });
    } finally {
      setLoading(false);
    }
  };

  // 点击电台
  const handleStationPress = (station: RadioStation) => {
    router.push({
      pathname: "/player",
      params: {
        stationData: JSON.stringify(station),
      },
    });
  };

  // 过滤后的电台列表
  const filteredStations = searchQuery
    ? stations.filter(s =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : stations;

  return (
    <ScreenContainer>
      <Toast 
        message={toast.message} 
        type={toast.type} 
        visible={toast.visible} 
        onHide={() => setToast({ ...toast, visible: false })}
      />
      <View className="flex-1">
        {/* 标题 */}
        <View className="px-6 pt-6 pb-4">
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center gap-3">
              <View style={{
                width: 56,
                height: 56,
                borderRadius: 12,
                backgroundColor: "#FF6B35",
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 3,
                borderColor: "white",
                shadowColor: "#FF6B35",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.5,
                shadowRadius: 12,
                elevation: 8,
              }}>
                <Text style={{ fontSize: 32 }}>🌅</Text>
              </View>
              <View>
                <Text className="text-3xl font-bold text-foreground">Sunset Radio</Text>
                <Text className="text-xs text-muted mt-0.5">Discover radio stations worldwide</Text>
              </View>
            </View>
            <Pressable
              onPress={() => router.push("/category-select")}
              style={({ pressed }) => [{ 
                opacity: pressed ? 0.9 : 1,
                transform: [{ scale: pressed ? 0.95 : 1 }],
                backgroundColor: "#FF6B35",
                paddingHorizontal: 20,
                paddingVertical: 10,
                borderRadius: 100,
                shadowColor: "#FF6B35",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.4,
                shadowRadius: 12,
                elevation: 6,
              }]}
            >
              <Text style={{ color: "white", fontSize: 14, fontWeight: "bold" }}>🎯 分类</Text>
            </Pressable>
          </View>
          {(selectedCategory || params.countryName) && (
            <View className="flex-row items-center gap-2 mt-2">
              {selectedCategory && (
                <View className="bg-primary/20 border border-primary px-3 py-1.5 rounded-full">
                  <Text className="text-primary text-xs font-semibold">{selectedCategory}</Text>
                </View>
              )}
              {params.countryName && (
                <View className="bg-surface px-3 py-1.5 rounded-full border border-border">
                  <Text className="text-foreground text-xs font-semibold">{params.countryName}</Text>
                </View>
              )}
            </View>
          )}
        </View>

        {/* 搜索栏 */}
        <View className="px-6 pb-4">
          <View className="flex-row items-center bg-surface rounded-3xl px-5 border border-border">
            <Text style={{ fontSize: 18, marginRight: 10, color: "#9ca3af" }}>🔍</Text>
            <TextInput
              className="flex-1 text-foreground py-3.5"
              placeholder="Search stations, countries, or genres"
              placeholderTextColor="#6b7280"
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
            />
            {searchQuery.length > 0 && (
              <Pressable
                onPress={() => {
                  setSearchQuery("");
                  loadStations();
                }}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.6 : 1,
                  padding: 8,
                })}
              >
                <Text style={{ fontSize: 18, color: "#9BA1A6" }}>✕</Text>
              </Pressable>
            )}
            <Pressable
              onPress={handleSearch}
              style={({ pressed }) => ({
                opacity: pressed ? 0.6 : 1,
                padding: 8,
                marginLeft: 4,
              })}
            >
              <Text style={{ fontSize: 18 }}>🔍</Text>
            </Pressable>
          </View>
        </View>

        {/* 国家快速筛选 */}
        <View className="px-6 pb-3">
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={[{ code: null, name: "全部", flag: "🌍" }, ...POPULAR_COUNTRIES]}
            keyExtractor={(item) => item.code || "all"}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  setSelectedCountry(item.code);
                  setSearchQuery("");
                }}
                style={({ pressed }) => ({
                  marginRight: 10,
                  backgroundColor: selectedCountry === item.code ? "#FF6B35" : "#16213e",
                  paddingHorizontal: 18,
                  paddingVertical: 10,
                  borderRadius: 24,
                  borderWidth: 1,
                  borderColor: selectedCountry === item.code ? "#FF6B35" : "rgba(255, 255, 255, 0.1)",
                  opacity: pressed ? 0.7 : 1,
                  transform: [{ scale: pressed ? 0.95 : 1 }],
                })}
              >
                <Text style={{ 
                  color: "white", 
                  fontSize: 14,
                  fontWeight: selectedCountry === item.code ? "600" : "400"
                }}>
                  {item.flag} {item.name}
                </Text>
              </Pressable>
            )}
          />
        </View>

        {/* 电台列表 */}
        {loading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#FF6B35" />
            <Text className="text-muted mt-4">加载中...</Text>
          </View>
        ) : filteredStations.length === 0 ? (
          <View className="flex-1 items-center justify-center px-6">
            <Text className="text-2xl mb-2">😕</Text>
            <Text className="text-foreground text-lg font-semibold mb-1">
              未找到电台
            </Text>
            <Text className="text-muted text-center">
              尝试搜索其他关键词或选择不同国家
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredStations}
            keyExtractor={(item) => item.stationuuid}
            renderItem={({ item }) => (
              <View className="px-6 mb-3">
                <StationCard
                  station={item}
                  onPress={handleStationPress}
                  isFavorite={favoriteIds.includes(item.stationuuid)}
                />
              </View>
            )}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}
      </View>
    </ScreenContainer>
  );
}
