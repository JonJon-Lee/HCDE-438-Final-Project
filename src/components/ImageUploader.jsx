function ImageUploader({ imageUrl, onFileChosen, onImageLoaded }) {
  function handleChange(event) {
    const file = event.target.files[0]
    if (file) {
      onFileChosen(file)
    }
  }

  return (
    <div className="box">
      <h2>Image</h2>

      <label className="image-area">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt="Uploaded"
            className="uploaded-image"
            onLoad={(event) => onImageLoaded(event.target)}
          />
        ) : (
          <p>Click to upload an image</p>
        )}
        <input type="file" accept="image/*" hidden onChange={handleChange} />
      </label>
    </div>
  )
}

export default ImageUploader
