import React, { createContext, useContext, useEffect, useReducer } from 'react'
import { loadState, saveState } from '../utils/storage'

const uid = () => Math.random().toString(36).slice(2, 9)

const initialData = {
    tasks: {},
    columns: {
        todo: { id: 'todo', title: 'To Do', taskIds: [] },
        inprogress: { id: 'inprogress', title: 'In Progress', taskIds: [] },
        done: { id: 'done', title: 'Done', taskIds: [] }
    },
    columnOrder: ['todo', 'inprogress', 'done']
}

const TaskStateContext = createContext()
const TaskDispatchContext = createContext()

function reducer(state, action) {
    switch (action.type) {
        case 'LOAD':
            return action.payload

        case 'ADD_TASK': {
            const id = 'task-' + uid()
            const task = {
                id,
                title: action.payload.title || 'Untitled',
                description: action.payload.description || '',
                tags: action.payload.tags || [],
                priority: action.payload.priority || 'Medium'
            }
            const columnId = action.payload.status || 'todo'
            const newTasks = { ...state.tasks, [id]: task }
            const newColumn = {
                ...state.columns[columnId],
                taskIds: [id, ...state.columns[columnId].taskIds]
            }
            return { ...state, tasks: newTasks, columns: { ...state.columns, [columnId]: newColumn } }
        }

        case 'EDIT_TASK': {
            const { id, updates } = action.payload
            if (!state.tasks[id]) return state
            const updatedTask = { ...state.tasks[id], ...updates }
            return { ...state, tasks: { ...state.tasks, [id]: updatedTask } }
        }

        case 'DELETE_TASK': {
            const { id } = action.payload
            const newTasks = { ...state.tasks }
            delete newTasks[id]
            const newColumns = Object.fromEntries(
                Object.entries(state.columns).map(([colId, col]) => [
                    colId,
                    { ...col, taskIds: col.taskIds.filter(tid => tid !== id) }
                ])
            )
            return { ...state, tasks: newTasks, columns: newColumns }
        }

        case 'MOVE_TASK': {
            // payload: { source, destination, draggableId }
            const { source, destination, draggableId } = action.payload
            if (!destination) return state
            const startCol = state.columns[source.droppableId]
            const finishCol = state.columns[destination.droppableId]

            if (startCol === finishCol) {
                const newTaskIds = Array.from(startCol.taskIds)
                newTaskIds.splice(source.index, 1)
                newTaskIds.splice(destination.index, 0, draggableId)
                const newCol = { ...startCol, taskIds: newTaskIds }
                return { ...state, columns: { ...state.columns, [newCol.id]: newCol } }
            }

            // moving between columns
            const startTaskIds = Array.from(startCol.taskIds)
            startTaskIds.splice(source.index, 1)
            const newStart = { ...startCol, taskIds: startTaskIds }

            const finishTaskIds = Array.from(finishCol.taskIds)
            finishTaskIds.splice(destination.index, 0, draggableId)
            const newFinish = { ...finishCol, taskIds: finishTaskIds }

            return {
                ...state,
                columns: { ...state.columns, [newStart.id]: newStart, [newFinish.id]: newFinish }
            }
        }

        case 'MOVE_TASK_TO_COLUMN': {
            // payload: { taskId, destColumnId, destIndex (optional) }
            const { taskId, destColumnId, destIndex = 0 } = action.payload
            // remove from any column
            const newColumns = Object.fromEntries(
                Object.entries(state.columns).map(([colId, col]) => {
                    return [colId, { ...col, taskIds: col.taskIds.filter(tid => tid !== taskId) }]
                })
            )
            const destCol = { ...newColumns[destColumnId] }
            const newTaskIds = Array.from(destCol.taskIds)
            newTaskIds.splice(destIndex, 0, taskId)
            destCol.taskIds = newTaskIds
            newColumns[destColumnId] = destCol
            return { ...state, columns: newColumns }
        }

        default:
            return state
    }
}

export function TaskProvider({ children }) {
    const persisted = loadState()
    const [state, dispatch] = useReducer(reducer, persisted || initialData)

    useEffect(() => {
        saveState(state)
    }, [state])

    // initial sample data if nothing persisted
    useEffect(() => {
        if (persisted) return
        const t1 = { id: 'task-' + uid(), title: 'Design board UI', description: 'Create wireframe for board', tags: ['design'], priority: 'High' }
        const t2 = { id: 'task-' + uid(), title: 'Setup Tailwind', description: 'Install Tailwind and configure', tags: ['setup'], priority: 'Medium' }
        const tasks = { [t1.id]: t1, [t2.id]: t2 }
        const columns = {
            todo: { id: 'todo', title: 'To Do', taskIds: [t1.id] },
            inprogress: { id: 'inprogress', title: 'In Progress', taskIds: [t2.id] },
            done: { id: 'done', title: 'Done', taskIds: [] }
        }
        dispatch({ type: 'LOAD', payload: { tasks, columns, columnOrder: ['todo', 'inprogress', 'done'] } })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
        <TaskStateContext.Provider value={state}>
            <TaskDispatchContext.Provider value={dispatch}>{children}</TaskDispatchContext.Provider>
        </TaskStateContext.Provider>
    )
}

export function useTaskState() {
    const ctx = useContext(TaskStateContext)
    if (!ctx) throw new Error('useTaskState must be used within TaskProvider')
    return ctx
}

export function useTaskDispatch() {
    const ctx = useContext(TaskDispatchContext)
    if (!ctx) throw new Error('useTaskDispatch must be used within TaskProvider')
    return ctx
}
