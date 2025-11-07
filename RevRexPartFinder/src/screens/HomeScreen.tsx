import React, { useState, useEffect } from 'react';
import { View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  ActivityIndicator,
  RefreshControl,
  Alert, Platform } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { getParts, getCategoriesWithChildren } from '../services/supabase';
import { Part, PartCategory } from '../types';
import { shadowStyles } from '../styles/shadows';

const HomeScreen: React.FC = () => {
  const { user } = useAuth();
  const [parts, setParts] = useState<Part[]>([]);
  const [categories, setCategories] = useState<PartCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [partsResponse, categoriesResponse] = await Promise.all([
        getParts(),
        getCategoriesWithChildren()
      ]);

      if (partsResponse.data) {
        setParts(partsResponse.data);
      }

      if (categoriesResponse.data) {
        setCategories(categoriesResponse.data);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredParts = parts.filter(part => {
    const matchesSearch = !searchQuery || 
      part.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      part.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = !selectedCategory || 
      part.category_id === selectedCategory ||
      part.category?.parent_id === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const renderPart = ({ item }: { item: Part }) => (
    <TouchableOpacity style={styles.partCard}>
      {item.image_url && (
        <Image source={{ uri: item.image_url }} style={styles.partImage} />
      )}
      <View style={styles.partInfo}>
        <Text style={styles.partName}>{item.name}</Text>
        <Text style={styles.partCategory}>{item.category?.name}</Text>
        <Text style={styles.partPrice}>${item.price.toFixed(2)}</Text>
        <Text style={styles.partCondition}>{item.condition}</Text>
        {item.car && (
          <Text style={styles.partCar}>
            {item.car.model?.manufacturer?.name} {item.car.model?.model_name} {item.car.year}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderCategory = ({ item }: { item: PartCategory }) => (
    <TouchableOpacity
      style={[
        styles.categoryCard,
        selectedCategory === item.category_id && styles.categoryCardSelected
      ]}
      onPress={() => setSelectedCategory(
        selectedCategory === item.category_id ? null : item.category_id
      )}
    >
      <Text style={styles.categoryName}>{item.name}</Text>
      {item.children && item.children.length > 0 && (
        <Text style={styles.categoryCount}>{item.children.length} subcategories</Text>
      )}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcomeText}>
          Welcome, {user?.name || 'User'}!
        </Text>
        <Text style={styles.subtitle}>
          Find quality used car parts
        </Text>
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="Search parts..."
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      <Text style={styles.sectionTitle}>Categories</Text>
      <FlatList
        data={categories}
        renderItem={renderCategory}
        keyExtractor={(item) => item.category_id}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesList}
      />

      <Text style={styles.sectionTitle}>Featured Parts</Text>
      <FlatList
        data={filteredParts}
        renderItem={renderPart}
        keyExtractor={(item) => item.part_id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        style={styles.partsList}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  searchInput: {
    height: 50,
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    margin: 15,
    fontSize: 16,
    backgroundColor: 'white',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 15,
    marginTop: 20,
    marginBottom: 10,
  },
  categoriesList: {
    paddingLeft: 15,
    marginBottom: 10,
  },
  categoryCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginRight: 10,
    minWidth: 120,
    alignItems: 'center',
    ...shadowStyles.small,
  },
  categoryCardSelected: {
    backgroundColor: '#007AFF',
  },
  categoryName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  categoryCount: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  partsList: {
    flex: 1,
    padding: 15,
  },
  partCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    flexDirection: 'row',
    ...shadowStyles.card,
  },
  partImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 15,
  },
  partInfo: {
    flex: 1,
  },
  partName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  partCategory: {
    fontSize: 14,
    color: '#666',
    marginBottom: 3,
  },
  partPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 3,
  },
  partCondition: {
    fontSize: 12,
    color: '#888',
    marginBottom: 3,
  },
  partCar: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
});

export default HomeScreen;