import React, { useState, useEffect } from 'react';
import { View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  Alert,
  ScrollView,
  Platform } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { getProfile, getPartnerProfile, signOut } from '../services/supabase';
import { User, ScrapyardPartner } from '../types';
import { shadowStyles } from '../styles/shadows';

const ProfileScreen: React.FC = () => {
  const { user, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [partnerProfile, setPartnerProfile] = useState<ScrapyardPartner | null>(null);

  const fetchPartnerProfile = async () => {
    if (!user || user.role !== 'partner') return;

    try {
      const { data, error } = await getPartnerProfile(user.id);
      if (error) {
        Alert.alert('Error', error.message);
        return;
      }
      setPartnerProfile(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load partner profile');
    }
  };

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          onPress: async () => {
            const { error } = await signOut();
            if (error) {
              Alert.alert('Error', error.message);
            }
          }
        }
      ]
    );
  };

  useEffect(() => {
    fetchPartnerProfile();
  }, [user]);

  const getRoleDisplay = (role: string) => {
    switch (role) {
      case 'admin': return 'Administrator';
      case 'partner': return 'Scrapyard Partner';
      case 'customer': return 'Customer';
      default: return role;
    }
  };

  if (!user) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          {user.avatar_url ? (
            <Image source={{ uri: user.avatar_url }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {user.name.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
        </View>
        
        <View style={styles.profileInfo}>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>
          <Text style={styles.role}>{getRoleDisplay(user.role)}</Text>
        </View>
      </View>

      {user.role === 'partner' && partnerProfile && (
        <View style={styles.partnerCard}>
          <Text style={styles.cardTitle}>Business Information</Text>
          <Text style={styles.businessName}>{partnerProfile.business_name}</Text>
          {partnerProfile.address && (
            <Text style={styles.businessDetail}>{partnerProfile.address}</Text>
          )}
          {partnerProfile.city && (
            <Text style={styles.businessDetail}>{partnerProfile.city}</Text>
          )}
          {partnerProfile.phone_number && (
            <Text style={styles.businessDetail}>{partnerProfile.phone_number}</Text>
          )}
          {partnerProfile.description && (
            <Text style={styles.businessDescription}>{partnerProfile.description}</Text>
          )}
          <View style={styles.verificationStatus}>
            <Text style={[styles.verificationText, { color: partnerProfile.verified ? '#34c759' : '#ff9500' }]}>
              {partnerProfile.verified ? '✓ Verified Partner' : 'Pending Verification'}
            </Text>
          </View>
        </View>
      )}

      <View style={styles.infoCard}>
        <Text style={styles.cardTitle}>Account Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Member Since:</Text>
          <Text style={styles.infoValue}>
            {new Date(user.created_at).toLocaleDateString()}
          </Text>
        </View>
        {user.phone && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Phone:</Text>
            <Text style={styles.infoValue}>{user.phone}</Text>
          </View>
        )}
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Account Type:</Text>
          <Text style={styles.infoValue}>{getRoleDisplay(user.role)}</Text>
        </View>
      </View>

      <View style={styles.actionsCard}>
        <Text style={styles.cardTitle}>Actions</Text>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={refreshProfile}
        >
          <Text style={styles.actionButtonText}>Refresh Profile</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.actionButton, styles.signOutButton]}
          onPress={handleSignOut}
        >
          <Text style={[styles.actionButtonText, styles.signOutButtonText]}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.versionContainer}>
        <Text style={styles.versionText}>RevRex Part Finder v1.0.0</Text>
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
  profileHeader: {
    backgroundColor: 'white',
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  avatarContainer: {
    marginRight: 15,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 32,
    color: 'white',
    fontWeight: 'bold',
  },
  profileInfo: {
    flex: 1,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  email: {
    fontSize: 16,
    color: '#666',
    marginBottom: 3,
  },
  role: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: 'bold',
  },
  partnerCard: {
    backgroundColor: 'white',
    margin: 15,
    padding: 20,
    borderRadius: 8,
    ...shadowStyles.card,
  },
  businessName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  businessDetail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  businessDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
    fontStyle: 'italic',
  },
  verificationStatus: {
    marginTop: 10,
  },
  verificationText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  infoCard: {
    backgroundColor: 'white',
    margin: 15,
    marginTop: 0,
    padding: 20,
    borderRadius: 8,
    ...shadowStyles.card,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: 'bold',
  },
  actionsCard: {
    backgroundColor: 'white',
    margin: 15,
    marginTop: 0,
    padding: 20,
    borderRadius: 8,
    ...shadowStyles.card,
  },
  actionButton: {
    backgroundColor: '#007AFF',
    height: 45,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  signOutButton: {
    backgroundColor: '#ff3b30',
  },
  signOutButtonText: {
    color: 'white',
  },
  versionContainer: {
    padding: 20,
    alignItems: 'center',
  },
  versionText: {
    fontSize: 12,
    color: '#999',
  },
});

export default ProfileScreen;