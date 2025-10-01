import React from 'react'
import { Droppable } from '@hello-pangea/dnd'
import TaskCard from './TaskCard'

export default function Column({ column, tasks }) {
    const columnColor = {
        todo: 'bg-blue-50 border-blue-200',
        inprogress: 'bg-yellow-50 border-yellow-200',
        done: 'bg-green-50 border-green-200'
    }

    return (
        <div className={`p-4 rounded-xl shadow-lg border-2 flex flex-col min-h-[250px] ${columnColor[column.id] || 'bg-gray-50 border-gray-300'}`}>
            <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-800 text-lg">{column.title}</h3>
                <span className="text-sm text-gray-500">{tasks.length}</span>
            </div>

            <Droppable droppableId={column.id}>
                {(provided, snapshot) => (
                    <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex-1 transition-colors min-h-[150px] p-1 rounded ${snapshot.isDraggingOver ? 'bg-indigo-50' : ''}`}
                    >
                        {tasks.map((task, index) => (
                            <TaskCard key={task.id} task={task} index={index} />
                        ))}
                        {provided.placeholder}
                    </div>
                )}
            </Droppable>
        </div>
    )
}
