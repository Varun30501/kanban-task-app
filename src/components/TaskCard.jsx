import React, { useState } from 'react'
import { Draggable } from '@hello-pangea/dnd'
import TaskModal from './TaskModal'

export default function TaskCard({ task, index }) {
    const [open, setOpen] = useState(false)

    const priorityColor = {
        High: 'bg-red-200 text-red-800',
        Medium: 'bg-yellow-200 text-yellow-800',
        Low: 'bg-green-200 text-green-800'
    }

    return (
        <>
            <Draggable draggableId={task.id} index={index}>
                {(provided, snapshot) => (
                    <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className={`mb-3 p-3 bg-white rounded-lg shadow-sm border cursor-pointer hover:shadow-md transition
                            ${snapshot.isDragging ? 'ring-2 ring-indigo-300' : ''}`}
                        onClick={() => setOpen(true)}
                    >
                        <div className="flex items-center justify-between">
                            <h4 className="font-medium text-gray-900 text-sm md:text-base">{task.title}</h4>
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded ${priorityColor[task.priority] || 'bg-gray-200 text-gray-800'}`}>
                                {task.priority}
                            </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1 max-h-12 overflow-hidden">{task.description}</p>
                        {task.tags && task.tags.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1">
                                {task.tags.map((t, i) => (
                                    <span key={i} className="text-xs px-2 py-0.5 bg-gray-100 rounded">{t}</span>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </Draggable>

            {open && <TaskModal task={task} onClose={() => setOpen(false)} />}
        </>
    )
}
