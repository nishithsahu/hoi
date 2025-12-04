# Cron Expression Parser

A command-line application that parses cron expressions, expands each field to show the times at which it will run, and calculates the next scheduled execution times.

## Features

- **Complete cron syntax parsing** with five time fields plus a command
- **Named months and days** - Use JAN-DEC and SUN-SAT instead of numbers
- **Advanced validation** - Comprehensive error checking with helpful messages
- **Next run scheduler** - Automatically calculates the next 5 execution times
- **All standard cron patterns:**
  - `*` - All valid values for the field
  - `*/n` - Step values (every n-th value)  
  - `n,m,o` - Comma-separated lists of specific values
  - `n-m` - Ranges of values
  - Combinations (e.g., `1,15-20,*/5`)

## Requirements

- Node.js (v12 or higher)

## Usage

```bash
node cron-parser.js "<cron_expression>"
```

The cron expression should include:
- **Minute** (0-59)
- **Hour** (0-23)
- **Day of month** (1-31)
- **Month** (1-12 or JAN-DEC)
- **Day of week** (0-7 or SUN-SAT, where 0 and 7 are Sunday)
- **Command** to execute

### Example

```bash
node cron-parser.js "*/15 0 1,15 * 1-5 /usr/bin/find"
```

**Output:**
```
Command: /usr/bin/find
minute      [ 0, 15, 30, 45 ]
hour        [ 0 ]
dayOfMonth  [ 1, 15 ]
month       [ 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 ]
dayOfWeek   [ 1, 2, 3, 4, 5 ]

Next runs:
2025-01-01T00:00:00.000Z
2025-01-01T00:15:00.000Z
2025-01-01T00:30:00.000Z
2025-01-01T00:45:00.000Z
2025-01-15T00:00:00.000Z
```

## More Examples

### Named Months and Days

Use month names (JAN-DEC) and day names (SUN-SAT):

```bash
node cron-parser.js "30 9 * JAN,JUN MON-FRI /backup"
```

**Output:**
```
Command: /backup
minute      [ 30 ]
hour        [ 9 ]
dayOfMonth  [ 1, 2, 3, ..., 31 ]
month       [ 1, 6 ]
dayOfWeek   [ 1, 2, 3, 4, 5 ]

Next runs:
2025-01-06T09:30:00.000Z
2025-01-07T09:30:00.000Z
...
```

### Every 5 Minutes During Business Hours

```bash
node cron-parser.js "*/5 9-17 * * MON-FRI /usr/bin/check"
```

**Output:**
```
Command: /usr/bin/check
minute      [ 0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55 ]
hour        [ 9, 10, 11, 12, 13, 14, 15, 16, 17 ]
dayOfMonth  [ 1, 2, 3, ..., 31 ]
month       [ 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 ]
dayOfWeek   [ 1, 2, 3, 4, 5 ]

Next runs:
[Shows next 5 scheduled executions]
```

### Complex Schedule with Multiple Patterns

```bash
node cron-parser.js "0,15,30,45 8,12,18 1-15 * * /complex/task"
```

**Output:**
```
Command: /complex/task
minute      [ 0, 15, 30, 45 ]
hour        [ 8, 12, 18 ]
dayOfMonth  [ 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15 ]
month       [ 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 ]
dayOfWeek   [ 0, 1, 2, 3, 4, 5, 6, 7 ]

Next runs:
[Shows next 5 scheduled executions]
```

## Supported Cron Syntax

### Patterns

| Pattern | Description | Example | Expands To |
|---------|-------------|---------|------------|
| `*` | All values | `* * * * *` | All valid values for each field |
| `n` | Specific value | `5 * * * *` | Minute 5 |
| `n,m` | List of values | `1,15 * * * *` | Minutes 1 and 15 |
| `n-m` | Range of values | `1-5 * * * *` | Minutes 1, 2, 3, 4, 5 |
| `*/n` | Step values | `*/15 * * * *` | Every 15 minutes (0, 15, 30, 45) |
| `n-m/s` | Range with step | `10-30/5 * * * *` | Minutes 10, 15, 20, 25, 30 |

### Named Values

| Field | Named Values | Example |
|-------|--------------|---------|
| Month | JAN, FEB, MAR, APR, MAY, JUN, JUL, AUG, SEP, OCT, NOV, DEC | `* * * JAN,JUN *` |
| Day of Week | SUN, MON, TUE, WED, THU, FRI, SAT | `* * * * MON-FRI` |

**Note:** Named values are case-insensitive and can be mixed with numeric values.

### Field Ranges

| Field | Numeric Range | Named Values | Description |
|-------|---------------|--------------|-------------|
| Minute | 0-59 | - | Minutes within an hour |
| Hour | 0-23 | - | Hours in a day (24-hour format) |
| Day of Month | 1-31 | - | Days in a month |
| Month | 1-12 | JAN-DEC | Months in a year |
| Day of Week | 0-7 | SUN-SAT | Days of the week (0 and 7 = Sunday) |

## Enhanced Features

### 1. Input Validation

The parser provides comprehensive error checking:

- **Range validation**: Ensures values are within valid bounds
- **Type validation**: Checks that values are valid integers
- **Logic validation**: Verifies ranges (start ≤ end), step values (> 0)
- **Named value validation**: Validates month and day names

**Example errors:**
```bash
node cron-parser.js "60 * * * * /cmd"
# Error: Value 60 out of range (0-59)

node cron-parser.js "10-5 * * * * /cmd"
# Error: Range start cannot be greater than end (10-5)

node cron-parser.js "* * * XYZ * /cmd"
# Error: Unknown name "XYZ"
```

### 2. Next Run Scheduler

The parser automatically calculates the next 5 scheduled execution times based on the current date and time. This helps you:

- **Verify schedule correctness**: See exactly when the job will run
- **Plan maintenance windows**: Know upcoming execution times
- **Debug schedules**: Confirm the cron expression does what you expect

The scheduler considers all fields (minute, hour, day of month, month, and day of week) to determine valid execution times.

### 3. Array Output Format

Results are displayed as JavaScript arrays for easy parsing and integration:

```javascript
minute      [ 0, 15, 30, 45 ]
hour        [ 0 ]
```

This format is ideal for:
- Programmatic consumption
- Copy-pasting into tests
- Quick visual verification

## Error Handling

The parser will display helpful error messages and exit if:
- No cron expression is provided
- The cron expression has fewer than 6 parts (5 time fields + command)
- Any field contains invalid values or ranges
- Named values are not recognized
- Numeric values are out of range
- Range logic is invalid (e.g., start > end)

## Implementation Details

### Architecture

The parser is structured into distinct modules:

1. **Field Parsing** (`parseField`)
   - Normalizes named values to numbers
   - Handles all cron syntax patterns
   - Validates inputs and ranges
   - Returns sorted, deduplicated arrays

2. **Validation** (`validateNumber`, `normalizeNames`)
   - Type checking for integers
   - Range boundary validation
   - Named value support and conversion

3. **Scheduling** (`getNextRun`, `getNextRuns`)
   - Iterates through time to find matches
   - Considers all cron fields simultaneously
   - Returns exact execution timestamps

4. **Expression Parsing** (`parseCronExpression`)
   - Splits input into fields
   - Orchestrates field parsing
   - Returns structured data

### Key Design Decisions

- **Set-based deduplication**: Prevents duplicate values in complex expressions
- **Incremental validation**: Fails fast with specific error messages
- **Named value support**: Case-insensitive string matching for readability
- **Minute-by-minute scheduling**: Simple but effective next-run calculation
- **Zero-based day of week**: Supports both 0 and 7 for Sunday (standard cron behavior)

## Notes

- This implementation follows the standard cron format
- Special time strings like `@yearly`, `@monthly`, `@daily` are not supported
- The parser does not validate calendar logic (e.g., February 31st will expand but won't match real dates)
- Next run calculations may be slow for very sparse schedules (e.g., once per year)
- Day of week uses 0-7 range where 0=Sunday, 1=Monday, ..., 6=Saturday, 7=Sunday

## License

This is a technical assessment project.
