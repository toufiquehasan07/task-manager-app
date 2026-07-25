import StatusBar from '@/components/status-bar';
import TaskCard from '@/components/task-card';
import { getAllCategories, selectCategories } from '@/store/categorySlice';
import {
  getAllTasks,
  getPendingTasks,
  selectPendingCount,
  selectTasks,
  toggleStarred,
  toggleStatus,
} from '@/store/taskSlice';
import { getLastSyncedAt } from '@/sync';
import { Priority, Status } from '@/types';
import { getLastSyncTimeMessage } from '@/utils/date';
import NetInfo from '@react-native-community/netinfo';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Chip, FAB } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

export interface TasksFilterOptions {
  queries?: { key: string; value: string }[];
  sortBy?: 'created_at' | 'due_date';
}

const TaskListScreen = () => {
  const dispatch = useDispatch<any>();

  const tasks = useSelector(selectTasks);
  const pendingCount = useSelector(selectPendingCount);
  // console.log("info tasks: ", tasks);
  const categories = useSelector(selectCategories);
  // console.log("info categories: ", categories)

  const router = useRouter();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<Status | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<Priority | null>(null);
  const [sortBy, setSortBy] = useState<'created_at' | 'due_date'>('due_date');
  const [online, setOnline] = useState<boolean>(true);
  const [lastSynced, setLastSynced] = useState('');

  const categoryNameById = (id: string) => categories.find((category) => category.id === id)?.name ?? 'Category';

  const nextCategoryFilter = () => {
    const ids = categories.map((category) => category.id);
    if (!categoryFilter) return setCategoryFilter(ids[0] ?? null);
    const i = ids.indexOf(categoryFilter);
    setCategoryFilter(i + 1 < ids.length ? ids[i + 1] : null);
  };

  const nextStatusFilter = () => {
    if (statusFilter === null) return setStatusFilter('open');
    if (statusFilter === 'open') return setStatusFilter('done');
    setStatusFilter(null);
  };

  const nextPriorityFilter = () => {
    if (priorityFilter === null) return setPriorityFilter('high');
    if (priorityFilter === 'high') return setPriorityFilter('medium');
    if (priorityFilter === 'medium') return setPriorityFilter('low');
    setPriorityFilter(null);
  };

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const queries: { key: string; value: string }[] = [];
    if (categoryFilter) queries.push({ key: 'category_id', value: categoryFilter });
    if (statusFilter) queries.push({ key: 'status', value: statusFilter });
    if (priorityFilter) queries.push({ key: 'priority', value: priorityFilter });
    if (debouncedSearch) queries.push({ key: 'title', value: debouncedSearch });

    dispatch(getAllTasks({ queries, sortBy } as TasksFilterOptions));
  }, [dispatch, categoryFilter, statusFilter, priorityFilter, sortBy, debouncedSearch]);

  useEffect(() => {
    dispatch(getPendingTasks());
  }, [dispatch]);

  useEffect(() => {
    if (categories?.length === 0) dispatch(getAllCategories());
  }, [dispatch, categories?.length]);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setOnline(!!state.isConnected);
    });
    return () => unsubscribe();
  }, []);

  useFocusEffect(useCallback(() => {
    const getLastSyncTime = async () => {
      const timestamp = await getLastSyncedAt();
      setLastSynced(getLastSyncTimeMessage(timestamp));
    }
    getLastSyncTime();
  }, []))

  return (
    <React.Fragment>
      <FAB icon="plus" style={styles.fab} onPress={() => router.push('/task/details/new')} />
      <SafeAreaView style={styles.screen}>
        <View style={{ paddingHorizontal: 15 }}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search tasks..."
            value={search}
            onChangeText={setSearch}
          />

          <View style={styles.filterRow}>
            <Chip mode={categoryFilter ? "flat" : "outlined"} onPress={nextCategoryFilter}>
              {categoryFilter ? categoryNameById(categoryFilter) : 'Category'}
            </Chip>
            <Chip mode={statusFilter ? "flat" : "outlined"} onPress={nextStatusFilter}>
              {statusFilter ?? 'Status'}
            </Chip>
            <Chip mode={priorityFilter ? "flat" : "outlined"} onPress={nextPriorityFilter}>
              {priorityFilter ?? 'Priority'}
            </Chip>
          </View>

          <View style={styles.sortRow}>
            <Text style={styles.sortLabel}>Sort by:</Text>
            <TouchableOpacity onPress={() => setSortBy('due_date')}>
              <Text style={[styles.sortOption, sortBy === 'due_date' && styles.sortOptionActive]}>
                Due date
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setSortBy('created_at')}>
              <Text style={[styles.sortOption, sortBy === 'created_at' && styles.sortOptionActive]}>
                Created
              </Text>
            </TouchableOpacity>
          </View>

          <StatusBar online={online} syncing={false} pending={pendingCount} lastSynced={lastSynced} />

        </View>
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              onToggleComplete={() => dispatch(toggleStatus({ id: item.id, newStatus: item.status === 'open' ? "done" : "open" }))}
              onToggleStar={() => dispatch(toggleStarred({ id: item.id, starred: !item.starred }))}
              onPress={() => router.push(`/task/details/${item.id}`)}
            />
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>No tasks match your filters.</Text>}
        />
      </SafeAreaView>
    </React.Fragment>
  );
};

export default TaskListScreen;

const styles = StyleSheet.create({
  screen: { flex: 1 },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 10,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 10
  },
  offlineText: {
    fontSize: 12,
    color: '#c0392b',
    marginBottom: 6
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 20,
    gap: 10
  },
  sortLabel: {
    fontSize: 12,
    color: '#666',
    marginRight: 4
  },
  sortOption: {
    fontSize: 12,
    color: '#666',
    marginRight: 10
  },
  sortOptionActive: {
    color: '#2c3e50',
    fontWeight: '700'
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    zIndex: 999
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 40
  },
  listContent: {
    paddingVertical: 10,
    paddingBottom: 100
  },
});