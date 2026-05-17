use("spotify");

function getStageInfo(stage) {
  if (!stage) {
    return null;
  }

  const info = {
    stage: stage.stage || null
  };

  if (stage.indexName) {
    info.indexName = stage.indexName;
  }

  if (stage.inputStage) {
    info.inputStage = getStageInfo(stage.inputStage);
  }

  return info;
}

function printExplainSummary(title, explainResult) {
  print(`\n=== ${title} ===`);

  printjson({
    winningPlan: getStageInfo(explainResult.queryPlanner.winningPlan),
    executionStats: {
      nReturned: explainResult.executionStats.nReturned,
      executionTimeMillis: explainResult.executionStats.executionTimeMillis,
      totalKeysExamined: explainResult.executionStats.totalKeysExamined,
      totalDocsExamined: explainResult.executionStats.totalDocsExamined
    }
  });
}

db.tracks.dropIndexes();

const query1 = {
  track_genre: "pop",
  "audio_features.danceability": { $gte: 0.7 }
};

const sort1 = {
  popularity: -1
};

const explainBeforeIndex = db.tracks.find(query1)
  .sort(sort1)
  .explain("executionStats");

printExplainSummary(
  "Частина 4. Завдання 1. Explain до створення індексу",
  explainBeforeIndex
);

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

print("\n=== Створені індекси ===");
printjson(
  db.tracks.getIndexes().map(index => ({
    name: index.name,
    key: index.key
  }))
);

const explainAfterIndex = db.tracks.find(query1)
  .sort(sort1)
  .explain("executionStats");

printExplainSummary(
  "Частина 4. Завдання 1. Explain після створення індексу",
  explainAfterIndex
);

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

const explainWorkMusic = db.tracks.find(query2)
  .explain("executionStats");

printExplainSummary(
  "Частина 4. Завдання 2. Explain для запиту музики для роботи",
  explainWorkMusic
);

const query3 = {
  track_genre: "pop",
  popularity: { $gte: 70 }
};

const explainCoveredQuery = db.tracks.find(query3)
  .explain("executionStats");

printExplainSummary(
  "Частина 4. Завдання 3. Перевірка covered query",
  explainCoveredQuery
);