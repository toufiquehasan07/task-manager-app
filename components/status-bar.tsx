import React from 'react';
import { StyleSheet } from 'react-native';
import {
    ActivityIndicator,
    Chip,
    Surface,
    Text,
} from 'react-native-paper';


interface Props {
    online: boolean;
    syncing: boolean;
    pending: number;
    lastSynced: string;
}

const StatusBar = ({
    online,
    syncing,
    pending,
    lastSynced,
}: Props) => {
    return (
        <Surface style={styles.container} elevation={1}>
            <Text variant="bodySmall">
                {online ? '🟢 Online' : '🔴 Offline'}
            </Text>

            <Text variant="bodySmall">
                Last synced {lastSynced}
            </Text>

            <Chip compact>{pending} pending</Chip>

            {syncing && <ActivityIndicator size={16} />}
        </Surface>
    );
}
export default StatusBar;

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
        justifyContent: 'space-between',
    },
});