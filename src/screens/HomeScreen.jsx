import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  TextInput,
  Modal,
  ScrollView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { usePosts } from '../hooks/usePosts';
import PostSkeleton from '../components/PostSkeleton';

const HomeScreen = ({ navigation }) => {
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterUserId, setFilterUserId] = useState(null);
  const [sortBy, setSortBy] = useState('id');
  const [showFilters, setShowFilters] = useState(false);
  
  const { posts, loading, loadingMore, error, hasMore, total, refetch, loadMore } = usePosts(
    searchQuery,
    filterUserId,
    sortBy
  );
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      // Refresh data when screen comes into focus
      refetch();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setFilterUserId(null);
    setSortBy('id');
  };

  const hasActiveFilters = searchQuery || filterUserId || sortBy !== 'id';

  if (loading && posts.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            Blog Posts
          </Text>
        </View>
        <ScrollView>
          {[1, 2, 3, 4, 5].map((i) => (
            <PostSkeleton key={i} />
          ))}
        </ScrollView>
      </View>
    );
  }

  if (error && posts.length === 0) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.background }]}>
        <Text style={[styles.errorText, { color: theme.error }]}>
          Error: {error}
        </Text>
        <TouchableOpacity
          style={[styles.retryButton, { backgroundColor: theme.primary }]}
          onPress={refetch}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.primary}
          />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <Text style={[styles.headerTitle, { color: theme.text }]}>
                Blog Posts
              </Text>
              {(searchQuery || filterUserId || total > 0) && (
                <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
                  {searchQuery || filterUserId 
                    ? `${posts.length} result${posts.length !== 1 ? 's' : ''}`
                    : total > 0 
                    ? `${total} total posts`
                    : ''}
                </Text>
              )}
            </View>
            
            {/* Search Bar */}
            <View style={styles.searchContainer}>
              <View style={[styles.searchInputContainer, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Text style={[styles.searchIcon, { color: theme.textSecondary }]}>🔍</Text>
                <TextInput
                  style={[styles.searchInput, { color: theme.text }]}
                  placeholder="Search posts..."
                  placeholderTextColor={theme.textSecondary}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearSearchButton}>
                    <Text style={[styles.clearSearchText, { color: theme.textSecondary }]}>✕</Text>
                  </TouchableOpacity>
                )}
              </View>
              <TouchableOpacity
                style={[
                  styles.filterButton,
                  { 
                    backgroundColor: hasActiveFilters ? theme.primary : theme.card,
                    borderColor: hasActiveFilters ? theme.primary : theme.border,
                  },
                ]}
                onPress={() => setShowFilters(true)}
              >
                <Text style={[styles.filterButtonText, { color: hasActiveFilters ? '#fff' : theme.text }]}>
                  🔽 Filter
                </Text>
              </TouchableOpacity>
            </View>

            {/* Active Filters */}
            {hasActiveFilters && (
              <View style={styles.activeFiltersContainer}>
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.activeFiltersContent}
                >
                  {searchQuery && (
                    <View style={[styles.filterChip, { backgroundColor: theme.primary + '20', borderColor: theme.primary }]}>
                      <Text style={[styles.filterChipText, { color: theme.primary }]}>
                        "{searchQuery.substring(0, 15)}{searchQuery.length > 15 ? '...' : ''}"
                      </Text>
                      <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.filterChipCloseButton}>
                        <Text style={[styles.filterChipClose, { color: theme.primary }]}>✕</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                  {filterUserId && (
                    <View style={[styles.filterChip, { backgroundColor: theme.primary + '20', borderColor: theme.primary }]}>
                      <Text style={[styles.filterChipText, { color: theme.primary }]}>User {filterUserId}</Text>
                      <TouchableOpacity onPress={() => setFilterUserId(null)} style={styles.filterChipCloseButton}>
                        <Text style={[styles.filterChipClose, { color: theme.primary }]}>✕</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                  {sortBy !== 'id' && (
                    <View style={[styles.filterChip, { backgroundColor: theme.primary + '20', borderColor: theme.primary }]}>
                      <Text style={[styles.filterChipText, { color: theme.primary }]}>Sort: {sortBy}</Text>
                      <TouchableOpacity onPress={() => setSortBy('id')} style={styles.filterChipCloseButton}>
                        <Text style={[styles.filterChipClose, { color: theme.primary }]}>✕</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                  <TouchableOpacity
                    style={[styles.clearFiltersButton, { borderColor: theme.border }]}
                    onPress={clearFilters}
                  >
                    <Text style={[styles.clearFiltersText, { color: theme.textSecondary }]}>
                      Clear
                    </Text>
                  </TouchableOpacity>
                </ScrollView>
              </View>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.postCard,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
            onPress={() => navigation.navigate('PostDetails', { postId: item.id })}
          >
            <View style={styles.postHeader}>
              <View style={[styles.postBadge, { backgroundColor: theme.primary + '15' }]}>
                <Text style={[styles.postBadgeText, { color: theme.primary }]}>#{item.id}</Text>
              </View>
              <View style={styles.postMeta}>
                <Text style={[styles.userIdText, { color: theme.textSecondary }]}>
                  User {item.userId}
                </Text>
              </View>
            </View>
            <Text style={[styles.postTitle, { color: theme.text }]} numberOfLines={2}>
              {item.title}
            </Text>
            <Text
              style={[styles.postBody, { color: theme.textSecondary }]}
              numberOfLines={3}
            >
              {item.body}
            </Text>
            <View style={styles.postFooter}>
              <Text style={[styles.readMore, { color: theme.primary }]}>
                Read more
              </Text>
              <Text style={[styles.readMoreArrow, { color: theme.primary }]}>→</Text>
            </View>
          </TouchableOpacity>
        )}
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.footerLoader}>
              <ActivityIndicator size="small" color={theme.primary} />
              <Text style={[styles.footerText, { color: theme.textSecondary }]}>
                Loading...
              </Text>
            </View>
          ) : !hasMore && posts.length > 0 ? (
            <View style={styles.footerLoader}>
              <Text style={[styles.footerText, { color: theme.textSecondary }]}>
                That's all
              </Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                {searchQuery || filterUserId
                  ? 'No results found'
                  : 'No posts available'}
              </Text>
            </View>
          ) : null
        }
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.primary }]}
        onPress={() => navigation.navigate('AddPost')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Filter Modal */}
      <Modal
        visible={showFilters}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowFilters(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Filters</Text>
              <TouchableOpacity 
                onPress={() => setShowFilters(false)}
                style={styles.modalCloseButton}
              >
                <Text style={[styles.modalClose, { color: theme.textSecondary }]}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {/* User ID Filter */}
              <View style={styles.filterSection}>
                <Text style={[styles.filterLabel, { color: theme.text }]}>
                  Filter by User ID
                </Text>
                <View style={styles.userIdButtons}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((userId) => (
                    <TouchableOpacity
                      key={userId}
                      style={[
                        styles.userIdButton,
                        {
                          backgroundColor:
                            filterUserId === userId ? theme.primary : theme.background,
                          borderColor: theme.border,
                        },
                      ]}
                      onPress={() =>
                        setFilterUserId(filterUserId === userId ? null : userId)
                      }
                    >
                      <Text
                        style={[
                          styles.userIdButtonText,
                          {
                            color:
                              filterUserId === userId ? '#fff' : theme.text,
                          },
                        ]}
                      >
                        {userId}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Sort By */}
              <View style={styles.filterSection}>
                <Text style={[styles.filterLabel, { color: theme.text }]}>
                  Sort By
                </Text>
                <TouchableOpacity
                  style={[
                    styles.sortOption,
                    {
                      backgroundColor:
                        sortBy === 'id' ? theme.primary : theme.background,
                      borderColor: theme.border,
                    },
                  ]}
                  onPress={() => setSortBy('id')}
                >
                  <Text
                    style={[
                      styles.sortOptionText,
                      { color: sortBy === 'id' ? '#fff' : theme.text },
                    ]}
                  >
                    ID (Default)
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.sortOption,
                    {
                      backgroundColor:
                        sortBy === 'title' ? theme.primary : theme.background,
                      borderColor: theme.border,
                    },
                  ]}
                  onPress={() => setSortBy('title')}
                >
                  <Text
                    style={[
                      styles.sortOptionText,
                      { color: sortBy === 'title' ? '#fff' : theme.text },
                    ]}
                  >
                    Title (A-Z)
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>

            <View style={[styles.modalFooter, { borderTopColor: theme.border }]}>
              <TouchableOpacity
                style={[styles.modalButton, { borderColor: theme.border }]}
                onPress={clearFilters}
              >
                <Text style={[styles.modalButtonText, { color: theme.text }]}>
                  Clear All
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: theme.primary }]}
                onPress={() => setShowFilters(false)}
              >
                <Text style={[styles.modalButtonText, { color: '#fff' }]}>
                  Apply
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  errorText: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  retryButton: {
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  postCard: {
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  postBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  postBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  postMeta: {
    flex: 1,
    alignItems: 'flex-end',
  },
  postTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    lineHeight: 24,
    letterSpacing: -0.2,
  },
  postBody: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  postFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  readMore: {
    fontSize: 14,
    fontWeight: '600',
  },
  readMoreArrow: {
    fontSize: 16,
    marginLeft: 4,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  fabText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '300',
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 10,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    padding: 0,
  },
  clearSearchButton: {
    padding: 4,
    marginLeft: 8,
  },
  clearSearchText: {
    fontSize: 16,
    fontWeight: '600',
  },
  filterButton: {
    height: 48,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  activeFiltersContainer: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  activeFiltersContent: {
    paddingRight: 20,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    marginRight: 8,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  filterChipCloseButton: {
    marginLeft: 6,
    padding: 2,
  },
  filterChipClose: {
    fontSize: 12,
    fontWeight: '700',
  },
  clearFiltersButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
  },
  clearFiltersText: {
    fontSize: 12,
    fontWeight: '600',
  },
  userIdText: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  footerLoader: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  footerText: {
    marginTop: 10,
    fontSize: 13,
    fontWeight: '500',
  },
  emptyContainer: {
    paddingVertical: 60,
    paddingHorizontal: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
  },
  modalClose: {
    fontSize: 20,
    fontWeight: '300',
  },
  modalBody: {
    padding: 20,
  },
  filterSection: {
    marginBottom: 28,
  },
  filterLabel: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 14,
    letterSpacing: -0.2,
  },
  userIdButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  userIdButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userIdButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  sortOption: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    marginBottom: 10,
  },
  sortOptionText: {
    fontSize: 15,
    fontWeight: '500',
  },
  modalFooter: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    borderTopWidth: 1,
    paddingTop: 16,
    paddingBottom: 8,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
});

export default HomeScreen;