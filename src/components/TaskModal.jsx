import React, { useState } from 'react'
import { useTaskDispatch, useTaskState } from '../context/TaskContext'
import TaskForm from './TaskForm'

export default function TaskModal({ task, onClose }) {
    const dispatch = useTaskDispatch()
    const state = useTaskState()
    const [editing, setEditing] = useState(false)

    function handleDelete() {
        if (window.confirm('Delete this task?')) {
            dispatch({ type: 'DELETE_TASK', payload: { id: task.id } })
            onClose()
        }
    }

    function handleSave(values) {
        dispatch({
            type: 'EDIT_TASK',
            payload: {
                id: task.id,
                updates: {
                    title: values.title,
                    description: values.description,
                    tags: values.tags,
                    priority: values.priority,
                },
            },
        })

        // If status changed, move to that column
        const currentColId =
            Object.values(state.columns).find((c) =>
                c.taskIds.includes(task.id)
            )?.id || 'todo'

        if (values.status && values.status !== currentColId) {
            dispatch({
                type: 'MOVE_TASK_TO_COLUMN',
                payload: {
                    taskId: task.id,
                    destColumnId: values.status,
                    destIndex: 0,
                },
            })
        }

        setEditing(false)
        onClose() // ✅ close modal after save
    }

    const currentColumn =
        Object.values(state.columns).find((c) =>
            c.taskIds.includes(task.id)
        )?.id || 'todo'

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* blurred background */}
            <div
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                onClick={onClose}
            ></div>

            <div className="relative z-10 w-full max-w-2xl bg-white rounded-xl shadow-xl p-5">
                <div className="flex justify-between items-start gap-4">
                    <h3 className="text-lg font-semibold">{task.title}</h3>
                    <div className="flex gap-2">
                        {!editing && (
                            <button
                                onClick={() => setEditing(true)}
                                className="px-3 py-1 border rounded hover:bg-gray-100"
                            >
                                Edit
                            </button>
                        )}
                        <button
                            onClick={handleDelete}
                            className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                        >
                            Delete
                        </button>
                        <button
                            onClick={onClose}
                            className="px-3 py-1 border rounded hover:bg-gray-100"
                        >
                            Close
                        </button>
                    </div>
                </div>

                <div className="mt-4">
                    {!editing ? (
                        <>
                            <p className="text-sm text-gray-700 whitespace-pre-wrap">
                                {task.description || 'No description.'}
                            </p>
                            <div className="mt-3 flex gap-2 flex-wrap">
                                <span className="text-xs px-2 py-0.5 bg-gray-100 rounded">
                                    {task.priority}
                                </span>
                                {task.tags &&
                                    task.tags.map((t, i) => (
                                        <span
                                            key={i}
                                            className="text-xs px-2 py-0.5 bg-gray-100 rounded"
                                        >
                                            {t}
                                        </span>
                                    ))}
                                <span className="text-xs px-2 py-0.5 bg-gray-50 rounded ml-auto">
                                    Column: {currentColumn}
                                </span>
                            </div>
                        </>
                    ) : (
                        <TaskForm
                            initial={{
                                title: task.title,
                                description: task.description,
                                tags: task.tags || [],
                                priority: task.priority,
                                status: currentColumn,
                            }}
                            onSubmit={handleSave}
                            // ✅ cancel closes modal completely
                            onClose={onClose}
                        />
                    )}
                </div>
            </div>
        </div>
    )
}
