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

const PartsScreen: React.FC = () => {
  const [parts, setParts] = useState<Part[]>([]);
  const [categories, setCategories] = useState<PartCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [selectedCondition, setSelectedCondition] = useState<string | null>(null);

  const conditions = ['new', 'used', 'refurbished'];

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
    
    const matchesPrice = 
      (!priceRange.min || part.price >= parseFloat(priceRange.min)) &&
      (!priceRange.max || part.price <= parseFloat(priceRange.max));
    
    const matchesCondition = !selectedCondition || part.condition === selectedCondition;
    
    return matchesSearch && matchesCategory && matchesPrice && matchesCondition;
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
        {item.partner && (
          <Text style={styles.partPartner}>
            {item.partner.business_name} {item.partner.verified && '✓'}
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

  const renderCondition = (condition: string) => (
    <TouchableOpacity
      style={[
        styles.conditionCard,
        selectedCondition === condition && styles.conditionCardSelected
      ]}
      onPress={() => setSelectedCondition(
        selectedCondition === condition ? null : condition
      )}
    >
      <Text style={styles.conditionText}>{condition.charAt(0).toUpperCase() + condition.slice(1)}</Text>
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

      <Text style={styles.sectionTitle}>Condition</Text>
      <FlatList
        data={conditions}
        renderItem={({ item }) => renderCondition(item)}
        keyExtractor={(item) => item}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.conditionsList}
      />

      <Text style={styles.sectionTitle}>Price Range</Text>
      <View style={styles.priceRangeContainer}>
        <TextInput
          style={styles.priceInput}
          placeholder="Min"
          value={priceRange.min}
          onChangeText={(text) => setPriceRange(prev => ({ ...prev, min: text }))}
          keyboardType="numeric"
        />
        <Text style={styles.priceSeparator}>-</Text>
        <TextInput
          style={styles.priceInput}
          placeholder="Max"
          value={priceRange.max}
          onChangeText={(text) => setPriceRange(prev => ({ ...prev, max: text }))}
          keyboardType="numeric"
        />
      </View>

      <Text style={styles.sectionTitle}>Parts ({filteredParts.length})</Text>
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
  conditionsList: {
    paddingLeft: 15,
    marginBottom: 10,
  },
  conditionCard: {
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 8,
    marginRight: 10,
    paddingHorizontal: 20,
    ...shadowStyles.small,
  },
  conditionCardSelected: {
    backgroundColor: '#007AFF',
  },
  conditionText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  priceRangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 15,
    marginBottom: 20,
  },
  priceInput: {
    flex: 1,
    height: 40,
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 16,
    backgroundColor: 'white',
  },
  priceSeparator: {
    marginHorizontal: 10,
    fontSize: 18,
    color: '#666',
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
  partPartner: {
    fontSize: 12,
    color: '#007AFF',
    marginTop: 3,
  },
});

export default PartsScreen;