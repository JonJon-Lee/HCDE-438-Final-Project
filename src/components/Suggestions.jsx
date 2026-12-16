import { useEffect, useState } from 'react'

const modes = [
  { mode: 'complement', label: 'Complementary', count: 2 },
  { mode: 'analogic', label: 'Analogous', count: 4 },
  { mode: 'triad', label: 'Triadic', count: 3 },
  { mode: 'monochrome', label: 'Shades and tints', count: 5 },
]

function Suggestions({ colors, selected, onPick }) {
  const base = colors[selected]
  const [schemes, setSchemes] = useState({})
  const [failed, setFailed] = useState([])

  useEffect(() => {
    let ignore = false
    setSchemes({})
    setFailed([])
    const hex = base.replace('#', '').toLowerCase()

    modes.forEach((item) => {
      const url = `https://www.thecolorapi.com/scheme?hex=${hex}&mode=${item.mode}&count=${item.count}&format=json`
      fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error(item.mode + ' failed with status ' + res.status)
          return res.json()
        })
        .then((data) => {
          if (ignore) return
          const hexes = data.colors.map((c) => c.hex.value)
          setSchemes((prev) => ({ ...prev, [item.mode]: hexes }))
        })
        .catch((err) => {
          console.error('Suggestions error:', err)
          if (!ignore) setFailed((prev) => [...prev, item.label])
        })
    })

    return () => {
      ignore = true
    }
  }, [base])

  const loading = Object.keys(schemes).length + failed.length < modes.length

  return (
    <div className="box">
      <h2>Suggestions for {base}</h2>
      <p className="note">Click a swatch to replace the selected color.</p>
      {loading && <p className="note">Loading suggestions...</p>}
      {failed.length > 0 && (
        <p className="error">Could not load: {failed.join(', ')}. See the browser console for details.</p>
      )}

      {modes.map((item) => {
        if (!schemes[item.mode]) return null
        return (
          <div key={item.mode} style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 14, marginBottom: 6 }}>{item.label}</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {schemes[item.mode].map((hex, i) => (
                <button
                  key={hex + i}
                  title={'Use ' + hex}
                  onClick={() => onPick(hex)}
                  style={{
                    background: hex,
                    width: 56,
                    height: 56,
                    border: '1px solid #ccc',
                    borderRadius: 6,
                    cursor: 'pointer',
                  }}
                />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default Suggestions
