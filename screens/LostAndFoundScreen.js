import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { lostFoundAPI } from '../services/api';

export default function LostAndFoundScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('all');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const filters = ['All', 'lost', 'found'];

  useEffect(() => {
    fetchItems();
  }, [selectedFilter]);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const response = await lostFoundAPI.getItems({
        type: selectedFilter === 'All' ? undefined : selectedFilter
      });
      
      if (response.success) {
        setItems(response.items);
      }
    } catch (error) {
      console.error('Failed to fetch items:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchItems();
    setRefreshing(false);
  };

  const handleClaim = async (itemId) => {
    Alert.alert(
      'Claim Item',
      'Are you sure you want to claim this item?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Claim',
          onPress: async () => {
            try {
              await lostFoundAPI.claimItem(itemId);
              Alert.alert('Success', 'Item claimed successfully!');
              fetchItems();
            } catch (error) {
              Alert.alert('Error', error.message || 'Failed to claim item');
            }
          }
        }
      ]
    );
  };

  const filteredItems = items;

  const renderIcon = (iconType) => {
    switch (iconType) {
      case 'wallet':
        return (
          <Svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <Rect x="4" y="6" width="20" height="16" rx="2" stroke="#F59E0B" strokeWidth="2" fill="none"/>
            <Path d="M4 10H24" stroke="#F59E0B" strokeWidth="2"/>
            <Circle cx="18" cy="15" r="2" fill="#F59E0B"/>
          </Svg>
        );
      case 'backpack':
        return (
          <Svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <Path d="M8 8C8 5.79086 9.79086 4 12 4H16C18.2091 4 20 5.79086 20 8V22H8V8Z" stroke="#EC4899" strokeWidth="2" fill="none"/>
            <Path d="M8 12H20" stroke="#EC4899" strokeWidth="2"/>
            <Path d="M12 4V8" stroke="#EC4899" strokeWidth="2" strokeLinecap="round"/>
            <Path d="M16 4V8" stroke="#EC4899" strokeWidth="2" strokeLinecap="round"/>
          </Svg>
        );
      case 'airpods':
        return (
          <Svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <Path d="M8 8C8 6.34315 9.34315 5 11 5C12.6569 5 14 6.34315 14 8V16C14 17.6569 12.6569 19 11 19C9.34315 19 8 17.6569 8 16V8Z" stroke="#6366F1" strokeWidth="2" fill="none"/>
            <Path d="M20 8C20 6.34315 18.6569 5 17 5C15.3431 5 14 6.34315 14 8V16C14 17.6569 15.3431 19 17 19C18.6569 19 20 17.6569 20 16V8Z" stroke="#6366F1" strokeWidth="2" fill="none"/>
          </Svg>
        );
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="#5B4FED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </Svg>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Lost & Found</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#5B4FED']} />
        }
      >
        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'all' && styles.tabActive]}
            onPress={() => setActiveTab('all')}
          >
            <Text style={[styles.tabText, activeTab === 'all' && styles.tabTextActive]}>
              All Items
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'my' && styles.tabActive]}
            onPress={() => setActiveTab('my')}
          >
            <Text style={[styles.tabText, activeTab === 'my' && styles.tabTextActive]}>
              My Reports
            </Text>
          </TouchableOpacity>
        </View>

        {/* Filter Chips */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.filtersContainer}
          contentContainerStyle={styles.filtersContent}
        >
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterChip,
                selectedFilter === filter && styles.filterChipActive,
              ]}
              onPress={() => setSelectedFilter(filter)}
            >
              <Text style={[
                styles.filterText,
                selectedFilter === filter && styles.filterTextActive,
              ]}>
                {filter.charAt(0).toUpperCase() + filter.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Items List */}
        {loading ? (
          <View style={{ alignItems: 'center', marginTop: 50 }}>
            <ActivityIndicator size="large" color="#5B4FED" />
          </View>
        ) : filteredItems.length === 0 ? (
          <View style={{ alignItems: 'center', marginTop: 50 }}>
            <Text style={{ fontSize: 16, color: '#999' }}>No items found</Text>
          </View>
        ) : (
          <View style={styles.itemsList}>
            {filteredItems.map((item) => (
              <TouchableOpacity
                key={item._id}
                style={styles.itemCard}
                onPress={() => navigation.navigate('ItemDetails', { item })}
              >
                <View style={[styles.itemIconContainer, { 
                  backgroundColor: item.type === 'found' ? '#D1FAE5' : '#FEF3C7' 
                }]}>
                  <Svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                    <Rect x="4" y="6" width="20" height="16" rx="2" stroke={item.type === 'found' ? '#10B981' : '#F59E0B'} strokeWidth="2" fill="none"/>
                    <Path d="M4 10H24" stroke={item.type === 'found' ? '#10B981' : '#F59E0B'} strokeWidth="2"/>
                    <Circle cx="18" cy="15" r="2" fill={item.type === 'found' ? '#10B981' : '#F59E0B'}/>
                  </Svg>
                </View>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.itemName}</Text>
                  <Text style={styles.itemDetails}>
                    <Text style={item.type === 'found' ? styles.foundText : styles.lostText}>
                      {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                    </Text>
                    {' · '}{item.location} · {item.date}
                  </Text>
                  {item.status === 'matched' && (
                    <Text style={[styles.matchText, { color: '#F59E0B' }]}>
                      Possible Match
                    </Text>
                  )}
                </View>
                {item.status === 'active' && item.type === 'found' && (
                  <TouchableOpacity onPress={() => handleClaim(item._id)}>
                    <Text style={{ color: '#5B4FED', fontSize: 12 }}>Claim</Text>
                  </TouchableOpacity>
                )}
                <Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <Path d="M7 4L13 10L7 16" stroke="#D1D5DB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </Svg>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Report Item Button */}
      <View style={styles.reportButtonContainer}>
        <TouchableOpacity 
          style={styles.reportButton}
          onPress={() => navigation.navigate('ReportItem')}
        >
          <Text style={styles.reportButtonText}>Report Item</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => navigation.navigate('Dashboard')}
        >
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
          </Svg>
          <Text style={styles.navText}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => navigation.navigate('RoomFinder')}
        >
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
            <Path d="M2 17L12 22L22 17" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
            <Path d="M2 12L12 17L22 12" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
          </Svg>
          <Text style={styles.navText}>Rooms</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => navigation.navigate('ActivityLookup')}
        >
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Rect x="3" y="3" width="7" height="7" rx="1" stroke="#5B4FED" strokeWidth="2" fill="none"/>
            <Rect x="14" y="3" width="7" height="7" rx="1" stroke="#5B4FED" strokeWidth="2" fill="none"/>
            <Rect x="3" y="14" width="7" height="7" rx="1" stroke="#5B4FED" strokeWidth="2" fill="none"/>
            <Rect x="14" y="14" width="7" height="7" rx="1" stroke="#5B4FED" strokeWidth="2" fill="none"/>
          </Svg>
          <Text style={[styles.navText, styles.navTextActive]}>Activities</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => navigation.navigate('Profile')}
        >
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Circle cx="12" cy="8" r="4" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
            <Path d="M4 20C4 16.6863 6.68629 14 10 14H14C17.3137 14 20 16.6863 20 20" stroke="#9CA3AF" strokeWidth="2"/>
          </Svg>
          <Text style={styles.navText}>Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    fontFamily: 'Inter_700Bold',
  },
  content: {
    flex: 1,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 8,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: 'transparent',
  },
  tabActive: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 3,
    borderBottomColor: '#5B4FED',
  },
  tabText: {
    fontSize: 15,
    color: '#9CA3AF',
    fontFamily: 'Inter_500Medium',
  },
  tabTextActive: {
    color: '#5B4FED',
    fontFamily: 'Inter_600SemiBold',
  },
  filtersContainer: {
    marginBottom: 20,
  },
  filtersContent: {
    paddingHorizontal: 20,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#5B4FED',
  },
  filterText: {
    fontSize: 14,
    color: '#6B7280',
    fontFamily: 'Inter_500Medium',
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontFamily: 'Inter_600SemiBold',
  },
  itemsList: {
    paddingHorizontal: 20,
    paddingBottom: 180,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  itemIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
    fontFamily: 'Inter_600SemiBold',
  },
  itemDetails: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 4,
    fontFamily: 'Inter_400Regular',
  },
  foundText: {
    color: '#10B981',
    fontFamily: 'Inter_600SemiBold',
  },
  lostText: {
    color: '#EC4899',
    fontFamily: 'Inter_600SemiBold',
  },
  matchText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  reportButtonContainer: {
    position: 'absolute',
    bottom: 80,
    left: 20,
    right: 20,
  },
  reportButton: {
    backgroundColor: '#5B4FED',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#5B4FED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  reportButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingVertical: 12,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
  },
  navText: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 4,
    fontFamily: 'Inter_500Medium',
  },
  navTextActive: {
    color: '#5B4FED',
    fontFamily: 'Inter_600SemiBold',
  },
});
