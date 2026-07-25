import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { DatePickerModal } from 'react-native-paper-dates';
import {
    Appbar,
    Button,
    Divider,
    List,
    Menu,
    Switch,
    TextInput,
} from 'react-native-paper';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
    Priority,
    Status,
} from '@/types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { createTask, deleteTask, selectTasks, updateTask } from '@/store/taskSlice';
import { selectCategories } from '@/store/categorySlice';
import { formatDate } from '@/utils/date';

const TaskDetailScreen = () => {
    const router = useRouter();
    const dispatch = useDispatch<any>();
    const { id } = useLocalSearchParams<{ id: string }>();

    const tasks = useSelector(selectTasks);
    const categories = useSelector(selectCategories);
    const task = tasks.find((task) => task.id === id);

    const isNew = !task;

    const [title, setTitle] = useState(task?.title ?? '');
    const [description, setDescription] = useState(task?.description ?? '');
    const [categoryId, setCategoryId] = useState(
        task?.categoryId
    );
    const [priority, setPriority] = useState<Priority>(
        task?.priority ?? 'medium'
    );
    const [dueDate, setDueDate] = useState(task?.dueDate);
    const [status, setStatus] = useState<Status>(
        task?.status ?? 'open'
    );
    const [starred, setStarred] = useState(task?.starred ?? false);
    const [categoryMenuVisible, setCategoryMenuVisible] = useState(false);
    const [priorityMenuVisible, setPriorityMenuVisible] = useState(false);
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const disabled = !title.trim() || !description.trim() || !categoryId || !priority || !dueDate;

    const handleUpdateTask = async () => {
        if (!id || disabled) {
            Alert.alert(
                "Validation Error",
                "Please fill in all required fields."
            );
            return;
        }

        setLoading(true);

        try {
            await dispatch(
                updateTask({
                    id,
                    title,
                    description,
                    categoryId,
                    priority,
                    dueDate,
                    starred,
                    status,
                })
            ).unwrap();

            Alert.alert(
                "Success",
                "Task updated successfully.",
                [
                    {
                        text: "OK",
                        onPress: () => router.back(),
                    },
                ]
            );
        } catch (err) {
            console.error("Error updating task:", err);
            Alert.alert(
                "Failed",
                "Failed to update task."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleCreateNewTask = async () => {
        if (disabled) {
            Alert.alert("Validation Error", "Unable to submit Form!")
            return;
        }

        setLoading(true);

        try {
            await dispatch(createTask({
                title,
                description,
                categoryId,
                priority,
                dueDate,
                starred,
                status,
            })).unwrap();

            Alert.alert("Success", "Task created successfully.", [
                {

                    text: 'OK',
                    onPress: () => router.back()
                }
            ]);
            return;
        } catch (err) {
            console.error("error in creating task: ", err);
            Alert.alert("Failed", "Failed to create task");
        } finally {
            setLoading(false);
        }
    }

    const handleDelete = async () => {
        // console.log('info id: ', id);
        if (!id) return;

        try {
            await dispatch(deleteTask(id)).unwrap();

            Alert.alert("Success", "Task delete successfully.", [
                {

                    text: 'OK',
                    onPress: () => router.back()
                }
            ]);
            return;
        } catch (err) {
            console.error("error in deleting task: ", err);
            Alert.alert("Failed", "Failed to delete task");
        } finally {
            setLoading(false);
        }
    }

    return (
        <SafeAreaView>
            <DatePickerModal
                locale="en"
                mode="single"
                visible={open}
                onDismiss={() => setOpen(false)}
                date={dueDate}
                onConfirm={({ date }) => {
                    setOpen(false);
                    if (date) {
                        setDueDate(formatDate(date));
                    }
                }}
            />
            <Appbar.Header>
                <Appbar.BackAction onPress={router.back} />
                <Appbar.Content
                    title={isNew ? 'New Task' : 'Edit Task'}
                />
                <Appbar.Action
                    icon={starred ? 'star' : 'star-outline'}
                    onPress={() => setStarred(!starred)}
                />
            </Appbar.Header>

            <ScrollView
                contentContainerStyle={styles.content}
            >
                <TextInput
                    mode="outlined"
                    label="Title"
                    value={title}
                    onChangeText={setTitle}
                />
                <TextInput
                    mode="outlined"
                    label="Description"
                    multiline
                    numberOfLines={4}
                    value={description}
                    onChangeText={setDescription}
                />
                <Menu
                    visible={categoryMenuVisible}
                    onDismiss={() => setCategoryMenuVisible(false)}
                    anchor={
                        <TextInput
                            mode="outlined"
                            label="Category"
                            value={
                                categories.find(
                                    (category) => category.id === categoryId
                                )?.name ?? ''
                            }
                            editable={false}
                            right={
                                <TextInput.Icon
                                    icon="menu-down"
                                    onPress={() =>
                                        setCategoryMenuVisible(true)
                                    }
                                />
                            }
                        />
                    }
                >
                    {categories.map((category) => (
                        <Menu.Item
                            key={category.id}
                            title={category.name}
                            onPress={() => {
                                setCategoryId(category.id);
                                setCategoryMenuVisible(false);
                            }}
                        />
                    ))}
                </Menu>
                <Menu
                    visible={priorityMenuVisible}
                    onDismiss={() => setPriorityMenuVisible(false)}
                    anchor={
                        <TextInput
                            mode="outlined"
                            label="Priority"
                            value={priority}
                            editable={false}
                            right={
                                <TextInput.Icon
                                    icon="menu-down"
                                    onPress={() =>
                                        setPriorityMenuVisible(true)
                                    }
                                />
                            }
                        />
                    }
                >
                    <Menu.Item
                        title="Low"
                        onPress={() => {
                            setPriority('low');
                            setPriorityMenuVisible(false);
                        }}
                    />
                    <Menu.Item
                        title="Medium"
                        onPress={() => {
                            setPriority('medium');
                            setPriorityMenuVisible(false);
                        }}
                    />
                    <Menu.Item
                        title="High"
                        onPress={() => {
                            setPriority('high');
                            setPriorityMenuVisible(false);
                        }}
                    />
                </Menu>

                <TextInput
                    mode="outlined"
                    label="Due Date"
                    value={dueDate}
                    editable={false}
                    right={
                        <TextInput.Icon icon="calendar" onPress={() => setOpen(true)} />
                    }
                />
                <List.Item
                    title="Completed"
                    right={() => (
                        <Switch
                            value={status === 'done'}
                            onValueChange={(checked) =>
                                setStatus(
                                    checked ? 'done' : 'open'
                                )
                            }
                        />
                    )}
                />

            </ScrollView>

            <Divider />

            <View style={styles.footer}>

                {!isNew && (
                    <Button
                        mode="outlined"
                        icon="delete"
                        onPress={() => handleDelete()}
                    >
                        Delete
                    </Button>
                )}

                <Button
                    mode="contained"
                    loading={loading}
                    disabled={loading}
                    icon="content-save"
                    style={{ flex: 1 }}
                    onPress={() => isNew ? handleCreateNewTask() : handleUpdateTask()}
                >
                    {isNew ? "Save" : "Update"}
                </Button>

            </View>

        </SafeAreaView>
    );
}

export default TaskDetailScreen;

const styles = StyleSheet.create({
    content: {
        padding: 16,
        gap: 16,
    },

    footer: {
        flexDirection: 'row',
        gap: 12,
        padding: 16,
    },
});