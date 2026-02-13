import React, { useState } from 'react';
import {
    View, Text, StyleSheet, FlatList, TouchableOpacity,
    TextInput, Modal, KeyboardAvoidingView, Platform, Switch
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useQuery, useRealm } from '@realm/react';
import { Task } from '../../utils/realm';
import { RootState } from '../../store';
import { logout } from '../auth/authSlice';
import { FirestoreService } from '../../api/firebase';
import { useTheme } from '../../theme/ThemeContext';
import { NotificationService } from '../../utils/notifications';

const TaskListScreen = () => {
    const dispatch = useDispatch();
    const realm = useRealm();
    const tasks = useQuery(Task).sorted('createdAt', true);
    const user = useSelector((state: RootState) => state.auth.user);
    const { theme, isDark, toggleTheme } = useTheme();

    const [modalVisible, setModalVisible] = useState(false);
    const [newTaskTitle, setNewTaskTitle] = useState('');

    const handleAddTask = () => {
        if (!newTaskTitle.trim()) return;

        const taskId = new Date().getTime().toString();
        realm.write(() => {
            realm.create('Task', {
                _id: taskId,
                title: newTaskTitle,
                completed: false,
                createdAt: new Date(),
            });
        });

        // Optional: Schedule a reminder for 1 hour later
        const reminderDate = new Date(Date.now() + 3600000);
        NotificationService.scheduleTaskReminder(taskId, newTaskTitle, reminderDate);

        setNewTaskTitle('');
        setModalVisible(false);
        syncWithFirestore();
    };

    const toggleTask = (task: Task) => {
        realm.write(() => {
            task.completed = !task.completed;
        });
        if (task.completed) {
            NotificationService.cancelReminder(task._id);
        }
        syncWithFirestore();
    };

    const deleteTask = (task: Task) => {
        realm.write(() => {
            realm.delete(task);
        });
        NotificationService.cancelReminder(task._id);
        syncWithFirestore();
    };

    const syncWithFirestore = async () => {
        if (!user) return;
        try {
            const taskList = tasks.map(t => ({
                _id: t._id,
                title: t.title,
                completed: t.completed,
                createdAt: t.createdAt.toISOString(),
            }));
            await FirestoreService.syncTasks(user.uid, taskList);
        } catch (error) {
            console.log('Sync failed:', error);
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <View style={styles.header}>
                <View>
                    <Text style={[styles.title, { color: theme.text }]}>My Tasks</Text>
                    <TouchableOpacity onPress={() => dispatch(logout())}>
                        <Text style={styles.logout}>Logout</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.themeToggle}>
                    <Text style={{ color: theme.subtext, marginRight: 8 }}>{isDark ? '🌙' : '☀️'}</Text>
                    <Switch value={isDark} onValueChange={toggleTheme} />
                </View>
            </View>

            <FlatList
                data={tasks}
                keyExtractor={(item) => item._id}
                initialNumToRender={10}
                maxToRenderPerBatch={10}
                windowSize={5}
                renderItem={({ item }) => (
                    <View style={[styles.taskItem, { backgroundColor: theme.card }]}>
                        <TouchableOpacity
                            style={[styles.checkbox, { borderColor: theme.primary }, item.completed && { backgroundColor: theme.primary }]}
                            onPress={() => toggleTask(item)}
                        />
                        <Text style={[
                            styles.taskTitle,
                            { color: theme.text },
                            item.completed && [styles.completedText, { color: theme.subtext }]
                        ]}>
                            {item.title}
                        </Text>
                        <TouchableOpacity onPress={() => deleteTask(item)}>
                            <Text style={[styles.deleteBtn, { color: theme.error }]}>✕</Text>
                        </TouchableOpacity>
                    </View>
                )}
                ListEmptyComponent={<Text style={[styles.empty, { color: theme.subtext }]}>No tasks yet. Tap + to add one.</Text>}
                contentContainerStyle={{ paddingBottom: 100 }}
            />

            <TouchableOpacity style={[styles.fab, { backgroundColor: theme.primary }]} onPress={() => setModalVisible(true)}>
                <Text style={styles.fabIcon}>+</Text>
            </TouchableOpacity>

            <Modal transparent visible={modalVisible} animationType="slide">
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.modalBg}
                >
                    <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
                        <Text style={[styles.modalTitle, { color: theme.text }]}>New Task</Text>
                        <TextInput
                            style={[styles.modalInput, { backgroundColor: isDark ? '#333' : '#f0f0f0', color: theme.text }]}
                            placeholder="What needs to be done?"
                            placeholderTextColor={theme.subtext}
                            value={newTaskTitle}
                            onChangeText={setNewTaskTitle}
                            autoFocus
                        />
                        <View style={styles.modalButtons}>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <Text style={[styles.cancelBtn, { color: theme.subtext }]}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={handleAddTask} style={[styles.addBtn, { backgroundColor: theme.primary }]}>
                                <Text style={styles.addBtnText}>Add Task</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, paddingTop: 60 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 30 },
    title: { fontSize: 32, fontWeight: 'bold' },
    logout: { color: '#FF3B30', fontSize: 16, fontWeight: '600', marginTop: 4 },
    themeToggle: { flexDirection: 'row', alignItems: 'center' },
    taskItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        borderRadius: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3
    },
    checkbox: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, marginRight: 15 },
    taskTitle: { flex: 1, fontSize: 17 },
    completedText: { textDecorationLine: 'line-through' },
    deleteBtn: { fontSize: 20, paddingHorizontal: 10 },
    empty: { textAlign: 'center', marginTop: 100, fontSize: 16 },
    fab: {
        position: 'absolute',
        bottom: 30,
        right: 30,
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
    },
    fabIcon: { color: '#fff', fontSize: 32, fontWeight: 'bold' },
    modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { padding: 25, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
    modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20 },
    modalInput: { padding: 15, borderRadius: 12, fontSize: 16, marginBottom: 20 },
    modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center' },
    cancelBtn: { marginRight: 25, fontSize: 16, fontWeight: '600' },
    addBtn: { paddingVertical: 12, paddingHorizontal: 25, borderRadius: 10 },
    addBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});

export default TaskListScreen;
