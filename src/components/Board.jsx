import React, { useState } from 'react'
import { DragDropContext } from '@hello-pangea/dnd'
import Column from './Column'
import TaskForm from './TaskForm'
import { useTaskState, useTaskDispatch } from '../context/TaskContext'

export default function Board() {
    const state = useTaskState()
    const dispatch = useTaskDispatch()
    const [showNew, setShowNew] = useState(false)

    function onDragEnd(result) {
        const { destination, source, draggableId } = result
        if (!destination) return
        if (destination.droppableId === source.droppableId && destination.index === source.index) return
        dispatch({ type: 'MOVE_TASK', payload: { source, destination, draggableId } })
    }

    return (
        <>
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">🚀 Your Kanban Board</h2>
                <div className="flex items-center gap-3">
                    <button
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                        onClick={() => setShowNew(v => !v)}
                    >
                        + New Task
                    </button>
                    <button
                        className="px-4 py-2 border rounded-lg hover:bg-gray-100 transition"
                        onClick={() => {
                            localStorage.removeItem('kanban_state_v1')
                            window.location.reload()
                        }}
                    >
                        Reset
                    </button>
                </div>
            </div>

            {showNew && (
                <div className="mb-6">
                    <TaskForm
                        onClose={() => setShowNew(false)}
                        onSubmit={(values) => {
                            dispatch({ type: 'ADD_TASK', payload: values })
                            setShowNew(false)
                        }}
                        initial={{ title: '', description: '', status: 'todo', tags: [], priority: 'Medium' }}
                    />
                </div>
            )}

            <DragDropContext onDragEnd={onDragEnd}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {state.columnOrder.map(colId => {
                        const column = state.columns[colId]
                        const tasks = column.taskIds.map(id => state.tasks[id]).filter(Boolean)
                        return (
                            <div
                                key={column.id}
                                className={`p-4 rounded-xl shadow-lg border-2 flex flex-col 
                                    ${colId === 'todo' ? 'bg-blue-50 border-blue-400' : ''} 
                                    ${colId === 'inprogress' ? 'bg-yellow-50 border-yellow-400' : ''} 
                                    ${colId === 'done' ? 'bg-green-50 border-green-400' : ''}`}
                            >
                                <Column column={column} tasks={tasks} />
                            </div>
                        )
                    })}
                </div>
            </DragDropContext>
        </>
    )
}
