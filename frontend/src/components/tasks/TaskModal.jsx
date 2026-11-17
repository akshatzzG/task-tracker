import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { X } from 'lucide-react'
import { taskSchema } from '../../validations/task.schemas'

function toLocalInput(value) {
  if (!value) return ''
  const date = new Date(value)
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

function FormField({ label, name, register, errors, ...props }) {
  const { as, ...inputProps } = props
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {as === 'textarea' ? <textarea id={name} {...register(name)} {...inputProps} /> : <input id={name} {...register(name)} {...inputProps} />}
      {errors[name] && <span className="field-error" role="alert">{errors[name].message}</span>}
    </div>
  )
}

export default function TaskModal({ task, onClose, onSave, isSaving = false }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: task?.title || '',
      description: task?.description || '',
      status: task?.status || 'pending',
      priority: task?.priority || 'medium',
      dueDate: toLocalInput(task?.dueDate),
    },
  })

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  async function submit(values) {
    const dueDate = values.dueDate ? new Date(values.dueDate).toISOString() : null
    await onSave({ ...values, dueDate })
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
        <header className="modal-header">
          <div><h2 id="task-modal-title">{task ? 'Edit task' : 'Create a task'}</h2><p>Keep the next step clear and manageable.</p></div>
          <button type="button" className="icon-button" aria-label="Close task form" onClick={onClose}><X size={17} /></button>
        </header>
        <form onSubmit={handleSubmit(submit)}>
          <div className="modal-body">
            <FormField label="Title" name="title" register={register} errors={errors} placeholder="What needs to get done?" maxLength={160} autoFocus />
            <FormField label="Description" name="description" register={register} errors={errors} as="textarea" placeholder="Add a few helpful details..." maxLength={5000} />
            <div className="modal-grid">
              <div className="field"><label htmlFor="status">Status</label><select id="status" {...register('status')}><option value="pending">Pending</option><option value="in-progress">In progress</option><option value="completed">Completed</option></select></div>
              <div className="field"><label htmlFor="priority">Priority</label><select id="priority" {...register('priority')}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></div>
            </div>
            <FormField label="Due date" name="dueDate" register={register} errors={errors} type="datetime-local" />
          </div>
          <footer className="modal-footer"><button type="button" className="button-secondary" onClick={onClose}>Cancel</button><button type="submit" className="button-primary" disabled={isSaving}>{isSaving ? 'Saving…' : task ? 'Save changes' : 'Create task'}</button></footer>
        </form>
      </section>
    </div>
  )
}