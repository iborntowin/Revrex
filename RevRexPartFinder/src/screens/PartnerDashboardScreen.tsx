import React, { useState, useEffect } from 'react';
import { View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView, Platform } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { getCars, getParts } from '../services/supabase';

const PartnerDashboardScreen: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalCars: 0,
    totalParts: 0,
    availableParts: 0,
    recentOrders: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    if (!user) return;

    try {
      setLoading(true);
      
      const [carsResponse, partsResponse] = await Promise.all([
        getCars(user.id),
        getParts()
      ]);

      const cars = carsResponse.data || [];
      const parts = partsResponse.data || [];
      const partnerParts = parts.filter(part => part.partner_id === user.id);
      const availableParts = partnerParts.filter(part => part.availability_status === 'available');

      setStats({
        totalCars: cars.length,
        totalParts: partnerParts.length,
        availableParts: availableParts.length,
        recentOrders: 0, // This would need a separate query
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [user]);

  const StatCard = ({ title, value, color }: { title: string; value: number; color: string }) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Partner Dashboard</Text>
        <Text style={styles.subtitle}>Welcome back, {user?.name}!</Text>
      </View>

      <View style={styles.statsContainer}>
        <StatCard title="Total Cars" value={stats.totalCars} color="#007AFF" />
        <StatCard title="Total Parts" value={stats.totalParts} color="#34c759" />
        <StatCard title="Available Parts" value={stats.availableParts} color="#ff9500" />
        <StatCard title="Recent Orders" value={stats.recentOrders} color="#ff3b30" />
      </View>

      <View style={styles.quickActionsContainer}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <View style={styles.actionCard}>
            <Text style={styles.actionIcon}>🚗</Text>
            <Text style={styles.actionTitle}>Add New Car</Text>
            <Text style={styles.actionSubtitle}>Start dismantling process</Text>
          </View>
          
          <View style={styles.actionCard}>
            <Text style={styles.actionIcon}>🔧</Text>
            <Text style={styles.actionTitle}>Manage Parts</Text>
            <Text style={styles.actionSubtitle}>View and edit inventory</Text>
          </View>
          
          <View style={styles.actionCard}>
            <Text style={styles.actionIcon}>📦</Text>
            <Text style={styles.actionTitle}>View Orders</Text>
            <Text style={styles.actionSubtitle}>Manage customer orders</Text>
          </View>
          
          <View style={styles.actionCard}>
            <Text style={styles.actionIcon}>📊</Text>
            <Text style={styles.actionTitle}>Analytics</Text>
            <Text style={styles.actionSubtitle}>View performance metrics</Text>
          </View>
        </View>
      </View>

      <View style={styles.recentActivityContainer}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <View style={styles.activityCard}>
          <Text style={styles.activityText}>No recent activity</Text>
          <Text style={styles.activitySubtext}>Start adding cars and parts to see activity here</Text>
        </View>
      </View>
    </ScrollView>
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
    backgroundColor: 'white',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 15,
    gap: 10,
  },
  statCard: {
    backgroundColor: 'white',
    flex: 1,
    minWidth: '45%',
    padding: 20,
    borderRadius: 8,
    borderLeftWidth: 4,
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
  statTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  quickActionsContainer: {
    padding: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  actionCard: {
    backgroundColor: 'white',
    flex: 1,
    minWidth: '45%',
    padding: 15,
    borderRadius: 8,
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
  actionIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 12,
    color: '#666',
  },
  recentActivityContainer: {
    padding: 15,
  },
  activityCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 8,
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
  activityText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 5,
  },
  activitySubtext: {
    fontSize: 14,
    color: '#666',
  },
});

export default PartnerDashboardScreen;