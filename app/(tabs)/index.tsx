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
        <View className="px-6 pt-4 pb-2">
          <View className="flex-row items-center justify-between mb-1">
            <Text className="text-3xl font-bold text-foreground">环球电台</Text>
            <Pressable
              onPress={() => router.push("/category-select")}
              style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
              className="bg-primary px-4 py-2 rounded-full"
            >
              <Text className="text-background text-sm font-semibold">🎯 分类</Text>
            </Pressable>
          </View>
          <View className="flex-row items-center gap-2">
            <Text className="text-sm text-muted">发现全球30000+电台</Text>
            {selectedCategory && (
              <View className="bg-primary px-2 py-1 rounded">
                <Text className="text-background text-xs font-medium">{selectedCategory}</Text>
              </View>
            )}
            {params.countryName && (
              <View className="bg-surface px-2 py-1 rounded border border-border">
                <Text className="text-foreground text-xs font-medium">{params.countryName}</Text>
              </View>
            )}
          </View>
        </View>

        {/* 搜索栏 */}
        <View className="px-6 pb-3">
          <View className="flex-row items-center bg-surface rounded-xl px-4">
            <TextInput
              className="flex-1 text-foreground py-3"
              placeholder="搜索电台名称..."
              placeholderTextColor="#9BA1A6"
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
                  marginRight: 8,
                  backgroundColor: selectedCountry === item.code ? "#0a7ea4" : "#1e2022",
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                  opacity: pressed ? 0.6 : (selectedCountry === item.code ? 1 : 0.8),
                })}
              >
                <Text style={{ color: "white", fontSize: 14 }}>
                  {item.flag} {item.name}
                </Text>
              </Pressable>
            )}
          />
        </View>

        {/* 电台列表 */}
        {loading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#0a7ea4" />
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
