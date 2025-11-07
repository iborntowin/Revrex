import React from 'react';
import { View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert, Platform } from 'react-native';

const InventoryScreen: React.FC = () => {
  const mockInventory = [
    { id: '1', name: 'Engine Block', car: 'BMW 3 Series 2018', quantity: 1, price: 1200 },
    { id: '2', name: 'Transmission', car: 'Mercedes C-Class 2019', quantity: 1, price: 800 },
    { id: '3', name: 'Alternator', car: 'Audi A4 2020', quantity: 2, price: 300 },
    { id: '4', name: 'Headlights', car: 'VW Golf 2017', quantity: 4, price: 150 },
  ];

  const handleEditPart = (partId: string) => {
    Alert.alert('Edit Part', `Editing part ${partId}. This feature will be implemented soon.`);
  };

  const renderInventoryItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.inventoryCard}
      onPress={() => handleEditPart(item.id)}
    >
      <View style={styles.inventoryInfo}>
        <Text style={styles.inventoryName}>{item.name}</Text>
        <Text style={styles.inventoryCar}>{item.car}</Text>
        <View style={styles.inventoryDetails}>
          <Text style={styles.inventoryQuantity}>Qty: {item.quantity}</Text>
          <Text style={styles.inventoryPrice}>${item.price}</Text>
        </View>
      </View>
      <Text style={styles.editArrow}>›</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Inventory Management</Text>
      <Text style={styles.subtitle}>Manage your parts inventory</Text>
      
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>4</Text>
          <Text style={styles.statLabel}>Total Parts</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>8</Text>
          <Text style={styles.statLabel}>Total Quantity</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>2</Text>
          <Text style={styles.statLabel}>Low Stock</Text>
        </View>
      </View>
      
      <Text style={styles.sectionTitle}>Current Inventory</Text>
      <FlatList
        data={mockInventory}
        renderItem={renderInventoryItem}
        keyExtractor={(item) => item.id}
        style={styles.inventoryList}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  statCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    minWidth: '30%',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
      web: {
        boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      },
    }),
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  inventoryList: {
    flex: 1,
  },
  inventoryCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
      web: {
        boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      },
    }),
  },
  inventoryInfo: {
    flex: 1,
  },
  inventoryName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  inventoryCar: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  inventoryDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  inventoryQuantity: {
    fontSize: 12,
    color: '#888',
  },
  inventoryPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  editArrow: {
    fontSize: 24,
    color: '#666',
    marginLeft: 10,
  },
});

export default InventoryScreen;