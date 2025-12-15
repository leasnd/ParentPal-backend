router.get('/user/:userId', async (req, res) => {
  try {
    const posts = await Forum.find({ userId: req.params.userId });

    res.json({ result: true, posts });
  } catch (err) {
    res.json({ result: false, error: err.message });
  }
});



router.get('/user/:userId', async (req, res) => {
  try {
    const posts = await Forum.find({ userId: req.params.userId });
    res.status(200).json({ result: true, posts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ result: false, error: 'Database error' });
  }
});
