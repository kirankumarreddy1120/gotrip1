const collections = new Map();

function getCollection(name) {
  if (!collections.has(name)) {
    collections.set(name, []);
  }
  return collections.get(name);
}

function matchesQuery(item, query = {}) {
  return Object.entries(query).every(([key, value]) => {
    if (value === undefined || value === null) {
      return item[key] === value;
    }

    if (typeof value === 'object' && !Array.isArray(value) && value.$in) {
      return value.$in.includes(item[key]);
    }

    return item[key] === value;
  });
}

function applyProjection(item, projection) {
  if (!projection || projection === '*') {
    return item;
  }

  const result = { ...item };
  const fields = projection.split(' ').filter(Boolean);
  const excluded = fields.filter(field => field.startsWith('-')).map(field => field.slice(1));
  const included = fields.filter(field => !field.startsWith('-'));

  if (included.length > 0) {
    Object.keys(result).forEach(key => {
      if (!included.includes(key)) {
        delete result[key];
      }
    });
  }

  if (excluded.length > 0) {
    excluded.forEach(key => delete result[key]);
  }

  return result;
}

function sortItems(items, sortSpec) {
  if (!sortSpec) return items;

  const sorted = [...items];
  const entries = Object.entries(sortSpec);
  sorted.sort((a, b) => {
    for (const [field, direction] of entries) {
      const multiplier = direction === -1 ? -1 : 1;
      const aValue = a[field] ?? '';
      const bValue = b[field] ?? '';
      if (aValue > bValue) return multiplier;
      if (aValue < bValue) return -multiplier;
    }
    return 0;
  });
  return sorted;
}

class Query {
  constructor(name, query = {}, { single = false } = {}) {
    this.name = name;
    this.query = query;
    this.single = single;
    this.projection = null;
    this.sortSpec = null;
  }

  select(projection) {
    this.projection = projection;
    return this;
  }

  sort(sortSpec) {
    this.sortSpec = sortSpec;
    return this;
  }

  execute() {
    const collection = getCollection(this.name);
    let items = collection.filter(item => matchesQuery(item, this.query));

    if (!this.single) {
      items = sortItems(items, this.sortSpec);
    } else {
      items = sortItems(items, this.sortSpec);
    }

    let result = this.single ? items[0] || null : items;

    if (this.projection) {
      result = this.single ? applyProjection(result, this.projection) : result.map(item => applyProjection(item, this.projection));
    }

    return result;
  }

  then(resolve, reject) {
    return Promise.resolve(this.execute()).then(resolve, reject);
  }

  catch(reject) {
    return Promise.resolve(this.execute()).catch(reject);
  }
}

function createRecord(name, data = {}) {
  const collection = getCollection(name);
  const record = {
    _id: data._id || `${name}-${Date.now()}-${collection.length + 1}`,
    ...data,
    createdAt: data.createdAt || new Date(),
    updatedAt: data.updatedAt || new Date()
  };

  record.save = async function save() {
    const index = collection.findIndex(item => item._id === record._id);
    if (index >= 0) {
      collection[index] = { ...collection[index], ...record, updatedAt: new Date() };
    } else {
      collection.push(record);
    }
    return record;
  };

  collection.push(record);
  return record;
}

function createMemoryModel(name) {
  return {
    create: (data) => Promise.resolve(createRecord(name, data)),
    find: (query = {}) => new Query(name, query),
    findById: (id) => new Query(name, { _id: id }, { single: true }),
    findOne: (query = {}) => Promise.resolve(new Query(name, query, { single: true }).execute()),
    deleteMany: () => Promise.resolve((collections.set(name, []), [])),
    countDocuments: () => Promise.resolve(getCollection(name).length)
  };
}

module.exports = {
  createMemoryModel,
  createRecord,
  getCollection,
  matchesQuery
};
