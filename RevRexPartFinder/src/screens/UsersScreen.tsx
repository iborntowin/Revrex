import React from 'react';
import { View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert, Platform } from 'react-native';
import { shadowStyles } from '../styles/shadows';

const UsersScreen: React.FC = () => {
  const mockUsers = [
    { id: '1', name: 'John Doe', email: 'john@example.com', role: 'customer', verified: true },
    { id: '2', name: 'Jane Smith', email: 'jane@example.com', role: 'partner', verified: false },
    { id: '3', name: 'Bob Johnson', email: 'bob@example.com', role: 'customer', verified: true },
    { id: '4', name: 'Alice Brown', email: 'alice@example.com', role: 'partner', verified: true },
  ];

  const handleVerifyUser = (userId: string) => {
    Alert.alert('Verify User', `Verifying user ${userId}. This feature will be implemented soon.`);
  };

  const handleManageUser = (userId: string) => {
    Alert.alert('Manage User', `Managing user ${userId}. This feature will be implemented soon.`);
  };

  const renderUserItem = ({ item }: { item: any }) => (
    <View style={styles.userCard}>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.name}</Text>
        <Text style={styles.userEmail}>{item.email}</Text>
        <View style={styles.userDetails}>
          <Text style={[styles.userRole, { color: item.role === 'admin' ? '#ff3b30' : item.role === 'partner' ? '#007AFF' : '#34c759' }]}>
            {item.role.charAt(0).toUpperCase() + item.role.slice(1)}
          </Text>
          <Text style={[styles.verificationStatus, { color: item.verified ? '#34c759' : '#ff9500' }]}>
            {item.verified ? 'Verified' : 'Pending'}
          </Text>
        </View>
      </View>
      <View style={styles.userActions}>
        {!item.verified && item.role === 'partner' && (
          <TouchableOpacity 
            style={[styles.actionButton, styles.verifyButton]}
            onPress={() => handleVerifyUser(item.id)}
          >
            <Text style={styles.actionButtonText}>Verify</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity 
          style={[styles.actionButton, styles.manageButton]}
          onPress={() => handleManageUser(item.id)}
        >
          <Text style={styles.actionButtonText}>Manage</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>User Management</Text>
      <Text style={styles.subtitle}>Manage all platform users</Text>
      
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>4</Text>
          <Text style={styles.statLabel}>Total Users</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>2</Text>
          <Text style={styles.statLabel}>Partners</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>1</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
      </View>
      
      <Text style={styles.sectionTitle}>All Users</Text>
      <FlatList
        data={mockUsers}
        renderItem={renderUserItem}
        keyExtractor={(item) => item.id}
        style={styles.usersList}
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
    ...shadowStyles.card,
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
  usersList: {
    flex: 1,
  },
  userCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    ...shadowStyles.card,
  },
  userInfo: {
    marginBottom: 15,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  userEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  userDetails: {
    flexDirection: 'row',
    gap: 10,
  },
  userRole: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
  },
  verificationStatus: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
  },
  userActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  verifyButton: {
    backgroundColor: '#34c759',
    flex: 1,
  },
  manageButton: {
    backgroundColor: '#007AFF',
    flex: 1,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default UsersScreen;