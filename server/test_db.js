import initSqlJs from 'sql.js';

async function test() {
  const SQL = await initSqlJs();
  const db = new SQL.Database();
  
  db.run('CREATE TABLE t (id INTEGER PRIMARY KEY, name TEXT)');
  db.run("INSERT INTO t (name) VALUES ('hello')");
  db.run("INSERT INTO t (name) VALUES ('world')");
  
  // Test 1: SELECT all with no params
  try {
    const stmt = db.prepare('SELECT * FROM t');
    stmt.bind([]);
    const results = [];
    while (stmt.step()) results.push(stmt.getAsObject());
    stmt.free();
    console.log('Test 1 (all, no params):', JSON.stringify(results));
  } catch (e) {
    console.error('Test 1 FAILED:', e.message);
  }
  
  // Test 2: SELECT with params
  try {
    const stmt = db.prepare('SELECT * FROM t WHERE id = ?');
    stmt.bind([1]);
    if (stmt.step()) {
      console.log('Test 2 (get with param):', JSON.stringify(stmt.getAsObject()));
    }
    stmt.reset();
    stmt.free();
  } catch (e) {
    console.error('Test 2 FAILED:', e.message);
  }
  
  // Test 3: Run with params (INSERT)
  try {
    const stmt = db.prepare('INSERT INTO t (name) VALUES (?)');
    stmt.bind(['test']);
    stmt.step();
    stmt.reset();
    stmt.free();
    console.log('Test 3 (insert with param): OK, rows modified:', db.getRowsModified());
  } catch (e) {
    console.error('Test 3 FAILED:', e.message);
  }
  
  // Test 4: Simulate the prepare wrapper exactly as database.js does it
  try {
    function prepare(sql) {
      const stmt = db.prepare(sql);
      return {
        run: (...params) => {
          stmt.bind(params);
          stmt.step();
          stmt.reset();
          stmt.free();
          return { changes: db.getRowsModified() };
        },
        get: (...params) => {
          stmt.bind(params);
          if (stmt.step()) {
            const result = stmt.getAsObject();
            stmt.reset();
            stmt.free();
            return result;
          }
          stmt.free();
          return undefined;
        },
        all: (...params) => {
          stmt.bind(params);
          const results = [];
          while (stmt.step()) {
            results.push(stmt.getAsObject());
          }
          stmt.free();
          return results;
        },
      };
    }
    
    // This simulates: prepare('SELECT * FROM t').all()
    const result = prepare('SELECT * FROM t').all();
    console.log('Test 4 (wrapper all, no params):', JSON.stringify(result));
  } catch (e) {
    console.error('Test 4 FAILED:', e.message);
  }
  
  // Test 5: The wrapper with a param
  try {
    function prepare2(sql) {
      const stmt = db.prepare(sql);
      return {
        get: (...params) => {
          stmt.bind(params);
          if (stmt.step()) {
            const result = stmt.getAsObject();
            stmt.reset();
            stmt.free();
            return result;
          }
          stmt.free();
          return undefined;
        },
      };
    }
    
    const result = prepare2("SELECT COUNT(*) as c FROM t").get();
    console.log('Test 5 (wrapper get count):', JSON.stringify(result));
  } catch (e) {
    console.error('Test 5 FAILED:', e.message);
  }
}

test().catch(e => console.error('FATAL:', e));
