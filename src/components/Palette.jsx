function Palette({ colors }) {
  return (
    <div className="box">
      <h2>Palette</h2>

      <div className="palette">
        {colors.map((color) => (
          <div key={color} className="swatch">
            <div className="swatch-color" style={{ backgroundColor: color }}></div>
            <p className="swatch-label">{color}</p>
          </div>
        ))}
      </div>

      <button>Save</button>
    </div>
  )
}

export default Palette
