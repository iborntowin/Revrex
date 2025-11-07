import React, { useState, useEffect } from 'react';
import { View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  ActivityIndicator,
  RefreshControl,
  Alert, Platform } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { getOrders } from '../services/supabase';
import { Order } from '../types';

const OrdersScreen: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const isCustomer = user.role === 'customer';
      const { data, error } = await getOrders(user.id, isCustomer);
      
      if (error) {
        Alert.alert('Error', error.message);
        return;
      }

      setOrders(data || []);
    } catch (error) {
      Alert.alert('Error', 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#ff9500';
      case 'confirmed': return '#007AFF';
      case 'processing': return '#5856d6';
      case 'shipped': return '#34c759';
      case 'delivered': return '#30d158';
      case 'cancelled': return '#ff3b30';
      default: return '#8e8e93';
    }
  };

  const getStatusText = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  useEffect(() => {
    fetchOrders();
  }, [user]);

  const renderOrder = ({ item }: { item: Order }) => (
    <TouchableOpacity style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderId}>Order #{item.order_id.slice(0, 8)}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
        </View>
      </View>
      
      <Text style={styles.orderDate}>
        {new Date(item.created_at).toLocaleDateString()}
      </Text>
      
      <Text style={styles.orderTotal}>
        Total: ${item.total_amount.toFixed(2)}
      </Text>
      
      <Text style={styles.orderItems}>
        {item.items?.length || 0} items
      </Text>
      
      {item.tracking_number && (
        <Text style={styles.trackingNumber}>
          Tracking: {item.tracking_number}
        </Text>
      )}
      
      {item.items && item.items.length > 0 && (
        <View style={styles.itemsPreview}>
          {item.items.slice(0, 3).map((orderItem, index) => (
            <View key={index} style={styles.itemPreview}>
              {orderItem.part?.image_url && (
                <Image 
                  source={{ uri: orderItem.part.image_url }} 
                  style={styles.itemImage} 
                />
              )}
              <Text style={styles.itemName} numberOfLines={1}>
                {orderItem.part_name}
              </Text>
            </View>
          ))}
          {item.items.length > 3 && (
            <Text style={styles.moreItems}>+{item.items.length - 3} more</Text>
          )}
        </View>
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
      <Text style={styles.title}>Orders</Text>
      
      {orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No orders yet</Text>
          <Text style={styles.emptySubtext}>
            {user?.role === 'customer' 
              ? 'Start shopping to see your orders here' 
              : 'No customer orders yet'
            }
          </Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrder}
          keyExtractor={(item) => item.order_id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          style={styles.ordersList}
        />
      )}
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
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    padding: 20,
    paddingBottom: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  ordersList: {
    flex: 1,
    padding: 15,
  },
  orderCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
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
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    color: 'white',
    fontWeight: 'bold',
  },
  orderDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  orderTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 5,
  },
  orderItems: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  trackingNumber: {
    fontSize: 12,
    color: '#007AFF',
    marginBottom: 10,
  },
  itemsPreview: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
  },
  itemPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
    marginBottom: 5,
  },
  itemImage: {
    width: 30,
    height: 30,
    borderRadius: 4,
    marginRight: 5,
  },
  itemName: {
    fontSize: 12,
    color: '#666',
    flex: 1,
  },
  moreItems: {
    fontSize: 12,
    color: '#999',
    alignSelf: 'center',
  },
});

export default OrdersScreen;