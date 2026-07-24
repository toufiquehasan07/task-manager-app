import React, { useState } from 'react';
import { FlatList, View, StyleSheet } from 'react-native';
import {
    Button,
    IconButton,
    List,
    Text,
    TextInput,
    Appbar
} from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useSelector, useDispatch } from 'react-redux';

import { SafeAreaView } from 'react-native-safe-area-context';
import { createCategory, deleteCategory, renameCategory, selectCategories, selectCategoriesStatus } from '@/store/categorySlice';

const CategoriesScreen = () => {
    const router = useRouter();
    const dispatch = useDispatch<any>();
    const categories = useSelector(selectCategories);
    const status = useSelector(selectCategoriesStatus);

    const [name, setName] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingName, setEditingName] = useState('');

    const loading = status === 'loading' && name !== '';

    const addCategory = async () => {
        if (!name.trim()) return;
        try {
            await dispatch(createCategory({ name })).unwrap();
            setName('');
        } catch (error) {
            console.error("error in creating category: ", error);
        }
    };

    const saveCategory = async () => {
        if (!editingName.trim() || !editingId) {
            return;
        }
        try {
            await dispatch(renameCategory({ id: editingId, newName: editingName })).unwrap();
            setName('');
        } catch (error) {
            console.error("error in creating category: ", error);
        }
        setEditingId(null);
        setEditingName('');
    };

    const deleteCategoryById = async (id: string) => {
        if (!id) {
            return;
        }
        try {
            await dispatch(deleteCategory({ id })).unwrap();
        } catch (error) {
            console.error("error in creating category: ", error);
        }
    };

    return (
        <SafeAreaView style={styles.screen}>
            <Appbar.Header>
                <Appbar.BackAction onPress={router.back} />
                <Appbar.Content
                    title='Categories'
                />
            </Appbar.Header>

            <View
                style={{
                    flexDirection: 'row',
                    marginTop: 16,
                    gap: 8,
                }}
            >
                <TextInput
                    mode="outlined"
                    style={{ flex: 1 }}
                    placeholder="New category"
                    value={name}
                    onChangeText={setName}
                />

                <Button
                    style={styles.button}
                    mode="contained"
                    onPress={addCategory}
                    loading={loading}
                    disabled={loading || !name.trim()}
                >
                    Add
                </Button>
            </View>

            <FlatList
                style={{ marginTop: 16 }}
                data={categories}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <List.Item
                        title={() =>
                            editingId === item.id ? (
                                <TextInput
                                    dense
                                    mode="outlined"
                                    value={editingName}
                                    onChangeText={setEditingName}
                                />
                            ) : (
                                <Text>{item.name}</Text>
                            )
                        }
                        right={() => (
                            <View
                                style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                }}
                            >
                                {editingId === item.id ? (
                                    <IconButton
                                        icon="check"
                                        onPress={saveCategory}
                                    />
                                ) : (
                                    <IconButton
                                        icon="pencil"
                                        onPress={() => {
                                            setEditingId(item.id);
                                            setEditingName(item.name);
                                        }}
                                    />
                                )}

                                <IconButton
                                    icon="delete-outline"
                                    onPress={() => deleteCategoryById(item.id)}
                                />
                            </View>
                        )}
                    />
                )}
                ListEmptyComponent={
                    <Text
                        variant="bodyMedium"
                        style={{ textAlign: 'center', marginTop: 40 }}
                    >
                        No categories found.
                    </Text>
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: "#FFF",
        paddingHorizontal: 12
    },
    button: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: "center"
    }
});

export default CategoriesScreen;