const express = require('express')
const cors = require('cors')
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const app = express()
require("dotenv").config()
const port = process.env.PORT || 3000

//middleware
app.use(cors())
app.use(express.json())

const uri = `mongodb+srv://${process.env.DB_NAME}:${process.env.DB_PASSWORD}@cluster0.7xap9dx.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    
    const db = client.db('khowadowa_db')
    const itemsCollection = db.collection('details')
    const storeCollection = db.collection('store')

    // Get all items
    app.get('/details', async (req, res) => {
      const result = await itemsCollection.find().toArray()
      res.send(result)
    })

    // Get single item
    app.get('/details/:id', async (req, res) => {
      const { id } = req.params
      const result = await itemsCollection.findOne({ _id: new ObjectId(id) })
      res.send(result)
    })

    // Top rated items
    app.get('/top_rated-items', async (req, res) => {
      const result = await itemsCollection
        .aggregate([
          { $addFields: { star_rating_num: { $toDouble: "$star_rating" } } },
          { $sort: { star_rating_num: -1 } },
          { $limit: 6 }
        ])
        .toArray();
      res.send(result);
    });

    // Search food items
    app.get('/search', async (req, res) => {
      const sertext = req.query.search
      const result = await itemsCollection
        .find({ food_name: { $regex: sertext, $options: "i" } })
        .toArray()
      res.send(result)
    })

    // Add new food item
    app.post('/details', async (req, res) => {
      const data = req.body
      const result = await itemsCollection.insertOne(data)
      res.send(result)
    })

    // Update item
    app.put('/items/:id', async (req, res) => {
      const { id } = req.params
      const data = req.body
      const filter = { _id: new ObjectId(id) }
      const update = { $set: data }
      const result = await itemsCollection.updateOne(filter, update)
      res.send(result)
    })

    // Get user reviews
    app.get('/my-reviews', async (req, res) => {
      const email = req.query.email
        if (!email) {
      return res.status(400).send({ error: "Email is required" });
    }
      const result = await itemsCollection.find({ user: email }).toArray()
      res.send(result)
    })

    // Delete review
    app.delete('/details/:id', async (req, res) => {
      const { id } = req.params
      const filter = { _id: new ObjectId(id) }
      const result = await itemsCollection.deleteOne(filter)
      res.send(result)
    })

    console.log("Connected to MongoDB!")
  } finally {}
}

run().catch(console.dir)

app.get('/', (req, res) => {
  res.send('Its ok bro')
})

app.listen(port, () => {
  console.log(`simple crud server is running on port ${port}`)
})
