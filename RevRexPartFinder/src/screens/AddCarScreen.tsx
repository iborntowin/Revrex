import React from 'react';
import { View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert, Platform } from 'react-native';

const AddCarScreen: React.FC = () => {
  const handleAddCar = () => {
    Alert.alert('Add Car', 'This feature will be implemented soon. It will include VIN scanning, photo capture, and part marking.');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add New Car</Text>
      <Text style={styles.subtitle}>Start the dismantling process</Text>
      
      <View style={styles.stepsContainer}>
        <View style={styles.stepCard}>
          <Text style={styles.stepNumber}>1</Text>
          <Text style={styles.stepTitle}>Enter VIN</Text>
          <Text style={styles.stepDescription}>Scan or enter the 17-character VIN</Text>
        </View>
        
        <View style={styles.stepCard}>
          <Text style={styles.stepNumber}>2</Text>
          <Text style={styles.stepTitle}>Confirm Details</Text>
          <Text style={styles.stepDescription}>Verify car information</Text>
        </View>
        
        <View style={styles.stepCard}>
          <Text style={styles.stepNumber}>3</Text>
          <Text style={styles.stepTitle}>Capture Photos</Text>
          <Text style={styles.stepDescription}>Take 8 required photos</Text>
        </View>
        
        <View style={styles.stepCard}>
          <Text style={styles.stepNumber}>4</Text>
          <Text style={styles.stepTitle}>Mark Parts</Text>
          <Text style={styles.stepDescription}>Select available parts</Text>
        </View>
      </View>
      
      <TouchableOpacity style={styles.addButton} onPress={handleAddCar}>
        <Text style={styles.addButtonText}>Start Adding Car</Text>
      </TouchableOpacity>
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
  stepsContainer: {
    marginBottom: 30,
  },
  stepCard: {
    backgroundColor: 'white',
    padding: 20,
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
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#007AFF',
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 30,
    marginRight: 15,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  stepDescription: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  addButton: {
    backgroundColor: '#007AFF',
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default AddCarScreen;