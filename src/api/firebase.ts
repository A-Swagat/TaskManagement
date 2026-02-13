import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

export const AuthService = {
    signUp: async (email: string, password: string) => {
        try {
            const userCredential = await auth().createUserWithEmailAndPassword(email, password);
            return userCredential.user;
        } catch (error: any) {
            throw error.message;
        }
    },

    login: async (email: string, password: string) => {
        try {
            const userCredential = await auth().signInWithEmailAndPassword(email, password);
            return userCredential.user;
        } catch (error: any) {
            console.log("  login error.message:::::::::::", error.message);
            throw error;
        }
    },

    logout: async () => {
        await auth().signOut();
    },

    onAuthStateChanged: (callback: any) => {
        return auth().onAuthStateChanged(callback);
    },
};

export const FirestoreService = {
    syncTasks: async (userId: string, tasks: any[]) => {
        const batch = firestore().batch();
        const userTasksRef = firestore().collection('users').doc(userId).collection('tasks');

        tasks.forEach((task) => {
            const docRef = userTasksRef.doc(task._id);
            batch.set(docRef, task, { merge: true });
        });

        await batch.commit();
    },
};
