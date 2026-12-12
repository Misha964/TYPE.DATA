/* Original TYPE.DATA exercises. Each language has seven entries per level. */
Object.assign(globalThis, { TDCodeLibrary: {
  python: [
    { difficulty: 0, text: `def total(values):
    result = 0
    for value in values:
        result += value
    return result` },
    { difficulty: 0, text: `def first_positive(values):
    for value in values:
        if value > 0:
            return value
    return None` },
    { difficulty: 0, text: `def labels(items):
    for index, item in enumerate(items, start=1):
        label = f"{index}. {item}"
        yield label` },
    { difficulty: 0, text: `def clamp(value, lower, upper):
    if lower > upper:
        raise ValueError("invalid bounds")
    return min(upper, max(lower, value))` },
    { difficulty: 0, text: `def initials(name):
    parts = name.strip().split()
    letters = (part[0].upper() for part in parts)
    return "".join(letters)` },
    { difficulty: 0, text: `def mean(values):
    if not values:
        return None
    return sum(values) / len(values)` },
    { difficulty: 0, text: `def parse_count(text):
    try:
        return int(text)
    except ValueError:
        return 0` },
    { difficulty: 1, text: `def frequencies(items):
    counts = {}
    for item in items:
        counts[item] = counts.get(item, 0) + 1
    return counts` },
    { difficulty: 1, text: `def prefix_sums(values):
    total = 0
    for value in values:
        total += value
        yield total` },
    { difficulty: 1, text: `def unique(items):
    seen = set()
    for item in items:
        if item not in seen:
            seen.add(item)
            yield item` },
    { difficulty: 1, text: `def pairs(items):
    for index in range(1, len(items)):
        previous = items[index - 1]
        yield previous, items[index]` },
    { difficulty: 1, text: `def binary_search(values, target):
    low, high = 0, len(values)
    while low < high:
        mid = (low + high) // 2
        if values[mid] < target:
            low = mid + 1
        else:
            high = mid
    return low` },
    { difficulty: 1, text: `def flatten(rows):
    for row in rows:
        for item in row:
            yield item` },
    { difficulty: 1, text: `def group_by(rows, key):
    groups = {}
    for row in rows:
        groups.setdefault(row[key], []).append(row)
    return groups` },
    { difficulty: 2, text: `from dataclasses import dataclass

@dataclass(frozen=True)
class Sensor:
    name: str
    reading: float` },
    { difficulty: 2, text: `def clean_lines(path):
    with open(path, encoding="utf-8") as stream:
        for line in stream:
            yield line.rstrip()` },
    { difficulty: 2, text: `def chunks(values, size):
    if size < 1:
        raise ValueError("positive size required")
    for start in range(0, len(values), size):
        yield values[start:start + size]` },
    { difficulty: 2, text: `from collections import deque

def recent(events, limit):
    history = deque(events, maxlen=limit)
    return list(history)` },
    { difficulty: 2, text: `def order_rows(rows):
    def priority(row):
        return -row["score"], row["name"]
    return sorted(rows, key=priority)` },
    { difficulty: 2, text: `def index_users(users):
    index = {}
    for user in users:
        index[user["id"]] = user
    return index` },
    { difficulty: 2, text: `from functools import lru_cache

@lru_cache(maxsize=128)
def normalized_tag(tag):
    return tag.strip().casefold()` }
  ],
  javascript: [
    { difficulty: 0, text: `function total(values) {
  let sum = 0;
  for (const value of values) sum += value;
  return sum;
}` },
    { difficulty: 0, text: `function firstPositive(values) {
  for (const value of values) {
    if (value > 0) return value;
  }
  return undefined;
}` },
    { difficulty: 0, text: `function labels(names) {
  return names.map((name, index) => {
    return \`\${index + 1}. \${name}\`;
  });
}` },
    { difficulty: 0, text: `function clamp(value, lower, upper) {
  if (lower > upper) throw new RangeError("invalid bounds");
  return Math.min(upper, Math.max(lower, value));
}` },
    { difficulty: 0, text: `function initials(name) {
  const parts = name.trim().split(/\\s+/);
  return parts.map(part => part.charAt(0).toUpperCase()).join("");
}` },
    { difficulty: 0, text: `function mean(values) {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}` },
    { difficulty: 0, text: `function parseCount(text) {
  const count = Number(text);
  return Number.isSafeInteger(count) ? count : 0;
}` },
    { difficulty: 1, text: `function frequencies(items) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return counts;
}` },
    { difficulty: 1, text: `function prefixSums(values) {
  let sum = 0;
  return values.map(value => {
    sum += value;
    return sum;
  });
}` },
    { difficulty: 1, text: `function uniqueNames(names) {
  const normalized = names.map(name => name.trim());
  return [...new Set(normalized)];
}` },
    { difficulty: 1, text: `function differences(values) {
  return values.slice(1).map((value, index) => {
    return value - values[index];
  });
}` },
    { difficulty: 1, text: `function lowerBound(values, target) {
  let low = 0, high = values.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (values[mid] < target) low = mid + 1;
    else high = mid;
  }
  return low;
}` },
    { difficulty: 1, text: `function flatten(rows) {
  const result = [];
  for (const row of rows) result.push(...row);
  return result;
}` },
    { difficulty: 1, text: `function groupByLength(names) {
  const groups = new Map();
  for (const name of names) {
    const group = groups.get(name.length) ?? [];
    group.push(name);
    groups.set(name.length, group);
  }
  return groups;
}` },
    { difficulty: 2, text: `function minutes(seconds) {
  const whole = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, "0");
  return \`\${whole}:\${rest}\`;
}` },
    { difficulty: 2, text: `function cleanLines(text) {
  const lines = text.split(/\\r?\\n/);
  return lines.map(line => line.trimEnd());
}` },
    { difficulty: 2, text: `function chunks(values, size) {
  if (!Number.isSafeInteger(size) || size < 1) throw new RangeError();
  const result = [];
  for (let i = 0; i < values.length; i += size) {
    result.push(values.slice(i, i + size));
  }
  return result;
}` },
    { difficulty: 2, text: `function recent(events, limit) {
  if (limit <= 0) return [];
  return events.slice(-limit);
}` },
    { difficulty: 2, text: `function rankScores(scores) {
  const sorted = [...scores];
  sorted.sort((a, b) => b - a);
  return sorted;
}` },
    { difficulty: 2, text: `function indexNames(names) {
  const index = new Map();
  names.forEach((name, position) => index.set(name, position));
  return index;
}` },
    { difficulty: 2, text: `function normalizedTag(tag) {
  const cleaned = tag.trim().toLowerCase();
  return cleaned.replace(/\\s+/g, "-");
}` }
  ],
  typescript: [
    { difficulty: 0, text: `function total(values: number[]): number {
  let sum = 0;
  for (const value of values) sum += value;
  return sum;
}` },
    { difficulty: 0, text: `function firstPositive(values: number[]): number | undefined {
  for (const value of values) {
    if (value > 0) return value;
  }
  return undefined;
}` },
    { difficulty: 0, text: `function labels(names: string[]): string[] {
  return names.map((name, index) => {
    return \`\${index + 1}. \${name}\`;
  });
}` },
    { difficulty: 0, text: `function clamp(value: number, lower: number, upper: number): number {
  if (lower > upper) throw new RangeError("invalid bounds");
  return Math.min(upper, Math.max(lower, value));
}` },
    { difficulty: 0, text: `function initials(name: string): string {
  const parts = name.trim().split(/\\s+/);
  return parts.map(part => part.charAt(0).toUpperCase()).join("");
}` },
    { difficulty: 0, text: `function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}` },
    { difficulty: 0, text: `function parseCount(text: string): number {
  const count = Number(text);
  return Number.isSafeInteger(count) ? count : 0;
}` },
    { difficulty: 1, text: `function frequencies(items: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return counts;
}` },
    { difficulty: 1, text: `function prefixSums(values: number[]): number[] {
  let sum = 0;
  return values.map(value => {
    sum += value;
    return sum;
  });
}` },
    { difficulty: 1, text: `function uniqueNames(names: string[]): string[] {
  const normalized = names.map(name => name.trim());
  return [...new Set(normalized)];
}` },
    { difficulty: 1, text: `function differences(values: number[]): number[] {
  return values.slice(1).map((value, index) => {
    return value - values[index];
  });
}` },
    { difficulty: 1, text: `function lowerBound(values: number[], target: number): number {
  let low = 0, high = values.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (values[mid] < target) low = mid + 1;
    else high = mid;
  }
  return low;
}` },
    { difficulty: 1, text: `function flatten(rows: number[][]): number[] {
  const result: number[] = [];
  for (const row of rows) result.push(...row);
  return result;
}` },
    { difficulty: 1, text: `function groupByLength(names: string[]): Map<number, string[]> {
  const groups = new Map<number, string[]>();
  for (const name of names) {
    const group = groups.get(name.length) ?? [];
    group.push(name);
    groups.set(name.length, group);
  }
  return groups;
}` },
    { difficulty: 2, text: `function minutes(seconds: number): string {
  const whole = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, "0");
  return \`\${whole}:\${rest}\`;
}` },
    { difficulty: 2, text: `function cleanLines(text: string): string[] {
  const lines = text.split(/\\r?\\n/);
  return lines.map(line => line.trimEnd());
}` },
    { difficulty: 2, text: `function chunks(values: number[], size: number): number[][] {
  if (!Number.isSafeInteger(size) || size < 1) throw new RangeError();
  const result: number[][] = [];
  for (let i = 0; i < values.length; i += size) {
    result.push(values.slice(i, i + size));
  }
  return result;
}` },
    { difficulty: 2, text: `function recent(events: string[], limit: number): string[] {
  if (limit <= 0) return [];
  return events.slice(-limit);
}` },
    { difficulty: 2, text: `function rankScores(scores: number[]): number[] {
  const sorted = [...scores];
  sorted.sort((a, b) => b - a);
  return sorted;
}` },
    { difficulty: 2, text: `function indexNames(names: string[]): Map<string, number> {
  const index = new Map<string, number>();
  names.forEach((name, position) => index.set(name, position));
  return index;
}` },
    { difficulty: 2, text: `function normalizedTag(tag: string): string {
  const cleaned = tag.trim().toLowerCase();
  return cleaned.replace(/\\s+/g, "-");
}` }
  ],
  cpp: [
    { difficulty: 0, text: `#include <vector>

int total(const std::vector<int>& values) {
    int sum = 0;
    for (int value : values) sum += value;
    return sum;
}` },
    { difficulty: 0, text: `#include <vector>

int firstPositive(const std::vector<int>& values) {
    for (int value : values) {
        if (value > 0) return value;
    }
    return 0;
}` },
    { difficulty: 0, text: `#include <string>

std::string label(int index, const std::string& name) {
    const auto prefix = std::to_string(index + 1);
    return prefix + ". " + name;
}` },
    { difficulty: 0, text: `#include <algorithm>
#include <stdexcept>

int bounded(int value, int lower, int upper) {
    if (lower > upper) throw std::invalid_argument("invalid bounds");
    return std::clamp(value, lower, upper);
}` },
    { difficulty: 0, text: `#include <string>

bool startsWith(const std::string& text, char letter) {
    if (text.empty()) return false;
    return text.front() == letter;
}` },
    { difficulty: 0, text: `#include <vector>
#include <numeric>

double mean(const std::vector<int>& values) {
    if (values.empty()) return 0.0;
    return std::accumulate(values.begin(), values.end(), 0.0) / values.size();
}` },
    { difficulty: 0, text: `int digits(unsigned value) {
    int count = 1;
    while (value >= 10) {
        value /= 10;
        ++count;
    }
    return count;
}` },
    { difficulty: 1, text: `#include <map>
#include <vector>

std::map<int, int> histogram(const std::vector<int>& values) {
    std::map<int, int> counts;
    for (int value : values) ++counts[value];
    return counts;
}` },
    { difficulty: 1, text: `#include <numeric>
#include <vector>

std::vector<int> prefixSums(std::vector<int> values) {
    std::partial_sum(values.begin(), values.end(), values.begin());
    return values;
}` },
    { difficulty: 1, text: `#include <algorithm>
#include <vector>

std::vector<int> uniqueSorted(std::vector<int> values) {
    std::sort(values.begin(), values.end());
    values.erase(std::unique(values.begin(), values.end()), values.end());
    return values;
}` },
    { difficulty: 1, text: `#include <algorithm>
#include <vector>

int spread(const std::vector<int>& values) {
    if (values.empty()) return 0;
    auto bounds = std::minmax_element(values.begin(), values.end());
    return *bounds.second - *bounds.first;
}` },
    { difficulty: 1, text: `#include <algorithm>
#include <vector>

bool contains(const std::vector<int>& sorted, int target) {
    auto found = std::lower_bound(sorted.begin(), sorted.end(), target);
    return found != sorted.end() && *found == target;
}` },
    { difficulty: 1, text: `#include <vector>

std::vector<int> flatten(const std::vector<std::vector<int>>& rows) {
    std::vector<int> result;
    for (const auto& row : rows) {
        result.insert(result.end(), row.begin(), row.end());
    }
    return result;
}` },
    { difficulty: 1, text: `#include <algorithm>
#include <vector>

void rotateLeft(std::vector<int>& values) {
    if (values.empty()) return;
    std::rotate(values.begin(), values.begin() + 1, values.end());
}` },
    { difficulty: 2, text: `struct Reading {
    int sensor;
    double value;
    bool above(double limit) const { return value > limit; }
};` },
    { difficulty: 2, text: `#include <istream>
#include <string>

std::string readLine(std::istream& input) {
    std::string line;
    std::getline(input, line);
    return line;
}` },
    { difficulty: 2, text: `#include <stdexcept>

int requirePositive(int size) {
    if (size <= 0) throw std::invalid_argument("positive size required");
    return size;
}` },
    { difficulty: 2, text: `#include <deque>

void record(std::deque<int>& history, int value) {
    history.push_back(value);
    if (history.size() > 10) history.pop_front();
}` },
    { difficulty: 2, text: `#include <algorithm>
#include <vector>

void rankScores(std::vector<int>& values) {
    auto descending = [](int a, int b) { return a > b; };
    std::stable_sort(values.begin(), values.end(), descending);
}` },
    { difficulty: 2, text: `#include <map>
#include <string>
#include <vector>

std::map<std::string, int> indexNames(const std::vector<std::string>& names) {
    std::map<std::string, int> index;
    int position = 0;
    for (const auto& name : names) index[name] = position++;
    return index;
}` },
    { difficulty: 2, text: `#include <string>

std::string joinPath(std::string base, const std::string& name) {
    if (!base.empty() && base.back() != '/') base += '/';
    return base + name;
}` }
  ],
  kotlin: [
    { difficulty: 0, text: `fun total(values: List<Int>): Int {
    var sum = 0
    for (value in values) sum += value
    return sum
}` },
    { difficulty: 0, text: `fun firstPositive(values: List<Int>): Int? {
    for (value in values) {
        if (value > 0) return value
    }
    return null
}` },
    { difficulty: 0, text: `fun labels(names: List<String>): List<String> {
    return names.mapIndexed { index, name ->
        "\${index + 1}. $name"
    }
}` },
    { difficulty: 0, text: `fun bounded(value: Int, lower: Int, upper: Int): Int {
    require(lower <= upper)
    return value.coerceIn(lower, upper)
}` },
    { difficulty: 0, text: `fun initials(name: String): String {
    val parts = name.trim().split(Regex("\\\\s+"))
    return parts.joinToString("") { it.take(1).uppercase() }
}` },
    { difficulty: 0, text: `fun mean(values: List<Int>): Double? {
    if (values.isEmpty()) return null
    return values.average()
}` },
    { difficulty: 0, text: `fun parseCount(text: String): Int {
    val count = text.trim().toIntOrNull()
    return count ?: 0
}` },
    { difficulty: 1, text: `fun histogram(names: List<String>): Map<String, Int> {
    val byName = names.groupingBy { it }
    return byName.eachCount()
}` },
    { difficulty: 1, text: `fun prefixSums(values: List<Int>): List<Int> {
    var total = 0
    return values.map { value ->
        total += value
        total
    }
}` },
    { difficulty: 1, text: `fun uniqueSorted(values: List<Int>): List<Int> {
    val distinct = values.toSortedSet()
    return distinct.toList()
}` },
    { difficulty: 1, text: `fun differences(values: List<Int>): List<Int> {
    return values.zipWithNext { previous, current ->
        current - previous
    }
}` },
    { difficulty: 1, text: `fun contains(sorted: List<Int>, target: Int): Boolean {
    val position = sorted.binarySearch(target)
    return position >= 0
}` },
    { difficulty: 1, text: `fun flatten(rows: List<List<Int>>): List<Int> {
    val result = mutableListOf<Int>()
    for (row in rows) result.addAll(row)
    return result
}` },
    { difficulty: 1, text: `fun groupByLength(names: List<String>): Map<Int, List<String>> {
    val cleaned = names.map { it.trim() }
    return cleaned.groupBy { it.length }
}` },
    { difficulty: 2, text: `fun minutes(seconds: Int): String {
    val whole = seconds / 60
    val rest = (seconds % 60).toString().padStart(2, '0')
    return "$whole:$rest"
}` },
    { difficulty: 2, text: `fun cleanLines(text: String): List<String> {
    return text.lineSequence()
        .map { it.trimEnd() }
        .toList()
}` },
    { difficulty: 2, text: `fun chunks(values: List<Int>, size: Int): List<List<Int>> {
    require(size > 0) { "positive size required" }
    return values.chunked(size)
}` },
    { difficulty: 2, text: `fun recent(events: List<String>, limit: Int): List<String> {
    if (limit <= 0) return emptyList()
    return events.takeLast(limit)
}` },
    { difficulty: 2, text: `fun rankScores(scores: List<Int>): List<Int> {
    val sorted = scores.toMutableList()
    sorted.sortDescending()
    return sorted
}` },
    { difficulty: 2, text: `fun indexNames(names: List<String>): Map<String, Int> {
    return names.withIndex().associate { (index, name) ->
        name to index
    }
}` },
    { difficulty: 2, text: `fun normalizedTag(tag: String): String {
    val clean = tag.trim().lowercase()
    return clean.replace(Regex("\\\\s+"), "-")
}` }
  ],
  sql: [
    { difficulty: 0, text: `SELECT id, name
FROM products
WHERE stock > 0
ORDER BY name;` },
    { difficulty: 0, text: `SELECT DISTINCT city
FROM users
WHERE city IS NOT NULL
ORDER BY city;` },
    { difficulty: 0, text: `SELECT id, price * quantity AS subtotal
FROM order_items
WHERE quantity > 0
ORDER BY subtotal DESC;` },
    { difficulty: 0, text: `SELECT name, due_date
FROM tasks
WHERE completed = 0
ORDER BY due_date;` },
    { difficulty: 0, text: `SELECT sensor_id, reading
FROM readings
WHERE reading BETWEEN 10 AND 30
ORDER BY sensor_id;` },
    { difficulty: 0, text: `SELECT name, COALESCE(city, 'Unknown') AS city
FROM users
WHERE active = 1
ORDER BY name;` },
    { difficulty: 0, text: `SELECT id, price
FROM products
ORDER BY price DESC
LIMIT 5;` },
    { difficulty: 1, text: `SELECT user_id, COUNT(*) AS order_count
FROM orders
GROUP BY user_id
HAVING COUNT(*) >= 3;` },
    { difficulty: 1, text: `SELECT sensor_id, MIN(reading), MAX(reading)
FROM readings
WHERE reading IS NOT NULL
GROUP BY sensor_id;` },
    { difficulty: 1, text: `SELECT u.name, o.id
FROM users AS u
JOIN orders AS o ON o.user_id = u.id
ORDER BY u.name;` },
    { difficulty: 1, text: `SELECT p.name, SUM(i.quantity) AS units
FROM products AS p
JOIN order_items AS i ON i.product_id = p.id
GROUP BY p.id, p.name;` },
    { difficulty: 1, text: `SELECT u.id, u.name
FROM users AS u
LEFT JOIN orders AS o ON o.user_id = u.id
WHERE o.id IS NULL;` },
    { difficulty: 1, text: `SELECT id, price
FROM products
WHERE price > (SELECT AVG(price) FROM products)
ORDER BY price;` },
    { difficulty: 1, text: `SELECT origin, destination
FROM edges
WHERE origin <> destination
GROUP BY origin, destination;` },
    { difficulty: 2, text: `WITH totals AS (
    SELECT user_id, SUM(amount) AS spent
    FROM orders
    GROUP BY user_id
)
SELECT user_id, spent FROM totals
ORDER BY spent DESC;` },
    { difficulty: 2, text: `SELECT sensor_id, recorded_at, reading,
       LAG(reading) OVER (
           PARTITION BY sensor_id ORDER BY recorded_at
       ) AS previous_reading
FROM readings;` },
    { difficulty: 2, text: `SELECT id, amount,
       SUM(amount) OVER (ORDER BY id) AS running_total
FROM orders
ORDER BY id;` },
    { difficulty: 2, text: `SELECT project_id,
       SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END) AS finished,
       COUNT(*) AS total
FROM tasks
GROUP BY project_id;` },
    { difficulty: 2, text: `SELECT u.id, u.name
FROM users AS u
WHERE EXISTS (
    SELECT 1 FROM tasks AS t
    WHERE t.user_id = u.id AND t.completed = 0
);` },
    { difficulty: 2, text: `SELECT category, name,
       RANK() OVER (PARTITION BY category ORDER BY price DESC) AS position
FROM products
ORDER BY category, position;` },
    { difficulty: 2, text: `WITH daily AS (
    SELECT day, AVG(reading) AS daily_mean
    FROM readings
    GROUP BY day
)
SELECT day, daily_mean FROM daily
ORDER BY day;` }
  ]
} });
