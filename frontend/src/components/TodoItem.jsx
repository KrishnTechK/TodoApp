export default function TodoItem({ todo }) {
  return (
    <li className={`todo-item${todo.isComplete ? ' complete' : ''}`}>
      <span className="status-dot" />
      <div>
        <h3>{todo.title}</h3>
        <p>{todo.desc}</p>
      </div>
    </li>
  )
}
