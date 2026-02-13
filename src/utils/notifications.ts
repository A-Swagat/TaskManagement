import notifee, { TriggerType, TimestampTrigger } from '@notifee/react-native';

export const NotificationService = {
    requestPermission: async () => {
        await notifee.requestPermission();
    },

    scheduleTaskReminder: async (taskId: string, title: string, date: Date) => {
        const trigger: TimestampTrigger = {
            type: TriggerType.TIMESTAMP,
            timestamp: date.getTime(),
        };

        await notifee.createTriggerNotification(
            {
                id: taskId,
                title: 'Task Reminder',
                body: title,
                android: {
                    channelId: 'task-reminders',
                },
            },
            trigger,
        );
    },

    cancelReminder: async (taskId: string) => {
        await notifee.cancelNotification(taskId);
    },
};

// Create a channel (required for Android)
notifee.createChannel({
    id: 'task-reminders',
    name: 'Task Reminders',
});
