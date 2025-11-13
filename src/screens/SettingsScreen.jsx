import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Switch,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { getAllKeys, clearAll } from '../utils/storage';

const SettingsScreen = () => {
  const { theme, isDarkMode, toggleTheme } = useTheme();
  const [storageKeys, setStorageKeys] = useState([]);

  useFocusEffect(
    useCallback(() => {
      loadStorageKeys();
    }, [])
  );

  const loadStorageKeys = async () => {
    const keys = await getAllKeys();
    setStorageKeys(keys);
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'Are you sure you want to clear all cached data? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await clearAll();
            setStorageKeys([]);
            Alert.alert('Success', 'All data has been cleared');
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.settingsContainer}>
        <Text style={[styles.settingsTitle, { color: theme.text }]}>
          ⚙️ Settings
        </Text>

        {/* Theme Toggle */}
        <View
          style={[
            styles.settingCard,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <View style={styles.settingRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.settingLabel, { color: theme.text }]}>
                Dark Mode
              </Text>
              <Text style={[styles.settingDescription, { color: theme.textSecondary }]}>
                Toggle between light and dark theme
              </Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={toggleTheme}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* Storage Info */}
        <View
          style={[
            styles.settingCard,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.settingLabel, { color: theme.text }]}>
            Storage Information
          </Text>
          <Text style={[styles.settingDescription, { color: theme.textSecondary }]}>
            {storageKeys.length} items stored locally
          </Text>
          {storageKeys.length > 0 && (
            <View style={styles.keysContainer}>
              {storageKeys.map((key) => (
                <Text key={key} style={[styles.keyText, { color: theme.textSecondary }]}>
                  • {key}
                </Text>
              ))}
            </View>
          )}
        </View>

        {/* Clear Data Button */}
        <TouchableOpacity
          style={[styles.clearButton, { backgroundColor: theme.error }]}
          onPress={handleClearData}
        >
          <Text style={styles.clearButtonText}>🗑️ Clear All Cached Data</Text>
        </TouchableOpacity>

        {/* App Info */}
        <View
          style={[
            styles.infoCard,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.infoTitle, { color: theme.text }]}>
            About This App
          </Text>
          <Text style={[styles.infoText, { color: theme.textSecondary }]}>
            React Native Blog App
          </Text>
          <Text style={[styles.infoText, { color: theme.textSecondary }]}>
            Version 1.0.0
          </Text>
          <Text style={[styles.infoText, { color: theme.textSecondary }]}>
            Built with:
          </Text>
          <Text style={[styles.infoText, { color: theme.textSecondary }]}>
            • React Native & Expo
          </Text>
          <Text style={[styles.infoText, { color: theme.textSecondary }]}>
            • React Navigation (Stack + Tabs)
          </Text>
          <Text style={[styles.infoText, { color: theme.textSecondary }]}>
            • AsyncStorage
          </Text>
          <Text style={[styles.infoText, { color: theme.textSecondary }]}>
            • JSONPlaceholder API
          </Text>
        </View>

        {/* Features List */}
        <View
          style={[
            styles.infoCard,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.infoTitle, { color: theme.text }]}>Features</Text>
          <Text style={[styles.infoText, { color: theme.textSecondary }]}>
            ✅ Browse posts from API
          </Text>
          <Text style={[styles.infoText, { color: theme.textSecondary }]}>
            ✅ View post details
          </Text>
          <Text style={[styles.infoText, { color: theme.textSecondary }]}>
            ✅ Create new posts
          </Text>
          <Text style={[styles.infoText, { color: theme.textSecondary }]}>
            ✅ Save favorites
          </Text>
          <Text style={[styles.infoText, { color: theme.textSecondary }]}>
            ✅ Draft saving
          </Text>
          <Text style={[styles.infoText, { color: theme.textSecondary }]}>
            ✅ Offline caching
          </Text>
          <Text style={[styles.infoText, { color: theme.textSecondary }]}>
            ✅ Pull to refresh
          </Text>
          <Text style={[styles.infoText, { color: theme.textSecondary }]}>
            ✅ Dark/Light theme
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  settingsContainer: {
    padding: 15,
  },
  settingsTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  settingCard: {
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    borderWidth: 1,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 5,
  },
  settingDescription: {
    fontSize: 14,
  },
  keysContainer: {
    marginTop: 10,
  },
  keyText: {
    fontSize: 12,
    marginBottom: 3,
  },
  clearButton: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  clearButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  infoCard: {
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 15,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    marginBottom: 5,
    lineHeight: 20,
  },
});

export default SettingsScreen;