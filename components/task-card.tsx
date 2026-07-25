import { Priority, Task } from '@/types/index';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
    Card,
    Checkbox,
    Chip,
    IconButton,
    Text
} from 'react-native-paper';

interface IProps {
    task: Task,
    onToggleComplete: () => void,
    onToggleStar: () => void,
    onPress: () => void
}

const priorityStyle = (priority: Priority) => {
    if (priority === 'high') {
        return { color: '#c0392b' };
    }

    if (priority === 'medium') {
        return { color: '#d68910' };
    }

    return { color: '#27ae60' };
}

const TaskCard: React.FC<IProps> = ({ task, onPress, onToggleComplete, onToggleStar }) => {

    return (
        <Card style={styles.card} mode="outlined" onPress={onPress}>
            <Card.Content>
                <View style={styles.header}>
                    <Text
                        variant="titleMedium"
                        style={task.status === 'done' && styles.completed}
                    >
                        {task.title}
                    </Text>

                    <IconButton
                        onPress={onToggleStar}
                        icon={task.starred ? 'star' : 'star-outline'}
                    />
                </View>

                {/* Category */}
                <Chip
                    compact
                    icon="folder-outline"
                    mode="outlined"
                    style={styles.categoryChip}
                >
                    {task.categoryName}
                </Chip>

                <View style={styles.infoRow}>
                    <Text style={[styles.priorityDot, priorityStyle(task.priority)]}>
                        ●
                    </Text>
                    <Text style={styles.priorityText}>
                        {task.priority}
                    </Text>
                </View>

                <View style={styles.footer}>
                    <Checkbox.Android
                        onPress={onToggleComplete}
                        status={
                            task.status === 'done'
                                ? 'checked'
                                : 'unchecked'
                        }
                    />

                    <Text>
                        Mark Complete
                    </Text>

                    <View style={{ flex: 1 }} />

                    <Text variant="bodySmall">
                        {task.dueDate}
                    </Text>
                </View>
            </Card.Content>
        </Card>
    );
}

export default TaskCard;

const styles = StyleSheet.create({
    card: {
        marginHorizontal: 12,
        marginBottom: 10,
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    priorityDot: { fontSize: 15, marginRight: 2 },

    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginTop: 5,
    },
    priorityText: {
        textTransform: 'capitalize',
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 12,
    },
    completed: {
        textDecorationLine: 'line-through'
    },
    categoryChip: {
        alignSelf: 'flex-start',
        marginBottom: 8,
    },
});