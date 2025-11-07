import React, { useState, useEffect } from 'react';
import { View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView, Platform } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { getParts, getCategoriesWithChildren } from '../services/supabase';

const AdminDashboardScreen: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPartners: 0,
    totalCustomers: 0,
    totalParts: 0,
    totalOrders: 0,
    pendingVerifications: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      setLoading(true);
      
      const [partsResponse, categoriesResponse] = await Promise.all([
        getParts(),
        getCategoriesWithChildren()
      ]);

      const parts = partsResponse.data || [];
      const categories = categoriesResponse.data || [];

      // These would need proper queries to the database
      setStats({
        totalUsers: 0, // Would need users count
        totalPartners: 0, // Would need partners count
        totalCustomers: 0, // Would need customers count
        totalParts: parts.length,
        totalOrders: 0, // Would need orders count
        pendingVerifications: 0, // Would need pending verifications count
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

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
        <Text style={styles.title}>Admin Dashboard</Text>
        <Text style={styles.subtitle}>Welcome, {user?.name}!</Text>
      </View>

      <View style={styles.statsContainer}>
        <StatCard title="Total Users" value={stats.totalUsers} color="#007AFF" />
        <StatCard title="Partners" value={stats.totalPartners} color="#34c759" />
        <StatCard title="Customers" value={stats.totalCustomers} color="#ff9500" />
        <StatCard title="Total Parts" value={stats.totalParts} color="#ff3b30" />
        <StatCard title="Total Orders" value={stats.totalOrders} color="#5856d6" />
        <StatCard title="Pending Verifications" value={stats.pendingVerifications} color="#ff9500" />
      </View>

      <View style={styles.adminActionsContainer}>
        <Text style={styles.sectionTitle}>Admin Actions</Text>
        <View style={styles.actionsGrid}>
          <View style={styles.actionCard}>
            <Text style={styles.actionIcon}>👥</Text>
            <Text style={styles.actionTitle}>Manage Users</Text>
            <Text style={styles.actionSubtitle}>View and manage all users</Text>
          </View>
          
          <View style={styles.actionCard}>
            <Text style={styles.actionIcon}>✅</Text>
            <Text style={styles.actionTitle}>Verify Partners</Text>
            <Text style={styles.actionSubtitle}>Review partner applications</Text>
          </View>
          
          <View style={styles.actionCard}>
            <Text style={styles.actionIcon}>📊</Text>
            <Text style={styles.actionTitle}>Analytics</Text>
            <Text style={styles.actionSubtitle}>View platform statistics</Text>
          </View>
          
          <View style={styles.actionCard}>
            <Text style={styles.actionIcon}>🔧</Text>
            <Text style={styles.actionTitle}>System Settings</Text>
            <Text style={styles.actionSubtitle}>Configure platform settings</Text>
          </View>
        </View>
      </View>

      <View style={styles.recentActivityContainer}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <View style={styles.activityCard}>
          <Text style={styles.activityText}>No recent admin activity</Text>
          <Text style={styles.activitySubtext}>Admin actions will appear here</Text>
        </View>
      </View>

      <View style={styles.systemInfoContainer}>
        <Text style={styles.sectionTitle}>System Information</Text>
        <View style={styles.systemInfoCard}>
          <Text style={styles.systemInfoText}>Platform: RevRex Part Finder</Text>
          <Text style={styles.systemInfoText}>Version: 1.0.0</Text>
          <Text style={styles.systemInfoText}>Environment: Production</Text>
          <Text style={styles.systemInfoText}>Database: Supabase</Text>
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
  adminActionsContainer: {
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
  systemInfoContainer: {
    padding: 15,
  },
  systemInfoCard: {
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
  systemInfoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
});

export default AdminDashboardScreen;