import Realm from 'realm';

export class Task extends Realm.Object {
    _id!: string;
    title!: string;
    completed!: boolean;
    createdAt!: Date;

    static schema = {
        name: 'Task',
        primaryKey: '_id',
        properties: {
            _id: 'string',
            title: 'string',
            completed: 'bool',
            createdAt: 'date',
        },
    };
}

export const realmConfig: Realm.Configuration = {
    schema: [Task],
    schemaVersion: 1,
};
