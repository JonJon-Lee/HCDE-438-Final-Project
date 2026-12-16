import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { collection, deleteDoc, doc, onSnapshot, orderBy, query, updateDoc } from 'firebase/firestore'
import { db } from '../firebase'

function SavedPalettes({ user, onLoad }) {
  const [saved, setSaved] = useState([])
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')

  useEffect(() => {
    setError('')
    setEditingId(null)
    if (!user) {
      setSaved([])
      return
    }

    const q = query(collection(db, 'users', user.uid, 'palettes'), orderBy('createdAt', 'desc'))
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setSaved(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
      },
      (err) => {
        console.error('Saved palettes error:', err)
        setError('Could not load your palettes.')
      }
    )
    return unsubscribe
  }, [user])

  async function handleRename(p) {
    const newName = editName.trim()
    if (newName === '' || newName === p.name) {
      setEditingId(null)
      return
    }
    try {
      await updateDoc(doc(db, 'users', user.uid, 'palettes', p.id), { name: newName })
      setEditingId(null)
    } catch (err) {
      console.error('Rename error:', err)
      setError('Could not rename that palette.')
    }
  }

  async function handleDelete(id) {
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'palettes', id))
    } catch (err) {
      console.error('Delete error:', err)
      setError('Could not delete that palette.')
    }
  }

  if (!user) {
    return (
      <div className="box">
        <h2>Saved palettes</h2>
        <p className="note">
          <Link to="/login">Log in</Link> or <Link to="/signup">sign up</Link> to save and load palettes.
        </p>
      </div>
    )
  }

  return (
    <div className="box">
      <h2>Saved palettes</h2>
      {error && <p className="error">{error}</p>}
      {!error && saved.length === 0 && (
        <p className="note">No saved palettes yet.</p>
      )}

      {saved.map((p) => (
        <div key={p.id} style={{ marginBottom: 12 }}>
          {editingId === p.id ? (
            <div style={{ marginBottom: 4 }}>
              <input
                value={editName}
                maxLength={60}
                autoFocus
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleRename(p)
                  if (e.key === 'Escape') setEditingId(null)
                }}
              />{' '}
              <button onClick={() => handleRename(p)}>Save name</button>{' '}
              <button onClick={() => setEditingId(null)}>Cancel</button>
            </div>
          ) : (
            <div style={{ fontSize: 14, marginBottom: 4 }}>{p.name}</div>
          )}

          <div style={{ display: 'flex', height: 28, marginBottom: 4 }}>
            {p.colors.map((hex, i) => (
              <div key={hex + i} title={hex} style={{ flex: 1, background: hex }} />
            ))}
          </div>

          <button onClick={() => onLoad(p.colors)}>Load</button>{' '}
          <button
            onClick={() => {
              setEditingId(p.id)
              setEditName(p.name)
            }}
          >
            Rename
          </button>{' '}
          <button onClick={() => handleDelete(p.id)}>Delete</button>
        </div>
      ))}
    </div>
  )
}

export default SavedPalettes
