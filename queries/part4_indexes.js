use("spotify");

print("\n=== Частина 4. Завдання 1. Explain до створення індексу ===");

db.tracks.dropIndexes();

const query1 = {
  track_genre: "pop",
  "audio_features.danceability": { $gte: 0.7 }
};

const sort1 = {
  popularity: -1
};

printjson(
  db.tracks.find(query1)
    .sort(sort1)
    .explain("executionStats")
);

print("\n=== Створення індексу для завдання 1 ===");

db.tracks.createIndex(
  {
    track_genre: 1,
    "audio_features.danceability": 1,
    popularity: -1
  },
  {
    name: "idx_genre_danceability_popularity"
  }
);

printjson(db.tracks.getIndexes());

print("\n=== Частина 4. Завдання 1. Explain після створення індексу ===");

printjson(
  db.tracks.find(query1)
    .sort(sort1)
    .explain("executionStats")
);

print("\n=== Частина 4. Завдання 2. Індекс для музики для роботи ===");

db.tracks.createIndex(
  {
    "audio_features.instrumentalness": 1,
    "audio_features.speechiness": 1,
    explicit: 1
  },
  {
    name: "idx_work_music"
  }
);

const query2 = {
  "audio_features.instrumentalness": { $gt: 0.5 },
  "audio_features.speechiness": { $lt: 0.1 },
  explicit: false
};

print("\n=== Explain для запиту музики для роботи ===");

printjson(
  db.tracks.find(query2)
    .explain("executionStats")
);

print("\n=== Частина 4. Завдання 3. Перевірка covered query ===");

const query3 = {
  track_genre: "pop",
  popularity: { $gte: 70 }
};

printjson(
  db.tracks.find(query3)
    .explain("executionStats")
);