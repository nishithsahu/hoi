const FIELD_CONFIG = {
    minute: { min: 0, max: 59, name: 'minute' },
    hour: { min: 0, max: 23, name: 'hour' },
    dayOfMonth: { min: 1, max: 31, name: 'day of month' },
    month: { min: 1, max: 12, name: 'month' },
    dayOfWeek: { min: 0, max: 7, name: 'day of week' }  // allow 0/7 for SUN
};

// named month support
const MONTH_NAMES = {
    JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6,
    JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12
};

// named day-of-week support
const WEEK_NAMES = {
    SUN: 0, MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5, SAT: 6
};

function throwError(msg) {
    console.error("Error:", msg);
    process.exit(1);
}

function normalizeNames(field, isMonth, isWeek) {
    return field.replace(/[A-Z]{3}/g, (name) => {
        if (isMonth && MONTH_NAMES[name]) return MONTH_NAMES[name];
        if (isWeek && WEEK_NAMES[name] !== undefined) return WEEK_NAMES[name];
        throwError(`Unknown name "${name}"`);
    });
}

function validateNumber(num, min, max) {
    if (!Number.isInteger(num)) throwError(`Invalid number "${num}"`);
    if (num < min || num > max) throwError(`Value ${num} out of range (${min}-${max})`);
}

function parseRange(start, end, min, max) {
    validateNumber(start, min, max);
    validateNumber(end, min, max);
    if (start > end) throwError(`Range start cannot be greater than end (${start}-${end})`);
    const values = [];
    for (let i = start; i <= end; i++) values.push(i);
    return values;
}

function parseStep(range, step, min, max) {
    const stepValue = parseInt(step, 10);
    if (!Number.isInteger(stepValue) || stepValue <= 0)
        throwError(`Invalid step value "${step}"`);

    let start = min;
    let end = max;

    if (range !== '*') {
        if (range.includes('-')) {
            const [rs, re] = range.split('-').map(n => parseInt(n, 10));
            start = rs;
            end = re;
        } else {
            start = parseInt(range, 10);
        }
    }

    validateNumber(start, min, max);
    validateNumber(end, min, max);

    if (start > end) throwError(`Range start cannot be greater than end (${start}-${end})`);

    const values = [];
    for (let i = start; i <= end; i += stepValue) {
        validateNumber(i, min, max);
        values.push(i);
    }
    return values;
}

function parseList(field, min, max) {
    const parts = field.split(',');
    const values = [];
    for (const part of parts) {
        if (part.includes('-')) {
            const [start, end] = part.split('-').map(n => parseInt(n, 10));
            values.push(...parseRange(start, end, min, max));
        } else {
            const value = parseInt(part, 10);
            validateNumber(value, min, max);
            values.push(value);
        }
    }
    return values;
}

function parseField(field, min, max, isMonth = false, isWeek = false) {
    // normalize names
    field = normalizeNames(field.toUpperCase(), isMonth, isWeek);

    const values = new Set();

    if (field === '*') {
        for (let i = min; i <= max; i++) values.add(i);
        return [...values];
    }

    if (field.includes('/')) {
        const [range, step] = field.split('/');
        parseStep(range, step, min, max).forEach(v => values.add(v));
        return [...values].sort((a, b) => a - b);
    }

    if (field.includes(',')) {
        parseList(field, min, max).forEach(v => values.add(v));
        return [...values].sort((a, b) => a - b);
    }

    if (field.includes('-')) {
        const [start, end] = field.split('-').map(n => parseInt(n, 10));
        parseRange(start, end, min, max).forEach(v => values.add(v));
        return [...values].sort((a, b) => a - b);
    }

    const value = parseInt(field, 10);
    validateNumber(value, min, max);
    values.add(value);

    return [...values].sort((a, b) => a - b);
}

// SCHEDULER

function getNextRun(fields, fromDate) {
    let d = new Date(fromDate.getTime());
    d.setSeconds(0);

    while (true) {
        if (
            fields.month.includes(d.getMonth() + 1) &&
            fields.dayOfMonth.includes(d.getDate()) &&
            fields.dayOfWeek.includes(d.getDay()) &&
            fields.hour.includes(d.getHours()) &&
            fields.minute.includes(d.getMinutes())
        ) {
            return d;
        }

        d.setMinutes(d.getMinutes() + 1);
    }
}

function getNextRuns(fields, fromDate, count = 5) {
    const result = [];
    let current = fromDate;

    for (let i = 0; i < count; i++) {
        const next = getNextRun(fields, current);
        result.push(next);
        current = new Date(next.getTime() + 60000);
    }

    return result;
}

// MAIN PARSER

function parseCronExpression(cronString) {
    const parts = cronString.trim().split(/\s+/);
    if (parts.length < 6) throwError("Invalid cron: must have at least 6 fields");

    const [
        minuteField, hourField, dayOfMonthField, monthField, dayOfWeekField, ...commandParts
    ] = parts;

    const fields = {
        minute: parseField(minuteField, 0, 59),
        hour: parseField(hourField, 0, 23),
        dayOfMonth: parseField(dayOfMonthField, 1, 31),
        month: parseField(monthField, 1, 12, true, false),
        dayOfWeek: parseField(dayOfWeekField, 0, 7, false, true)
    };

    const command = commandParts.join(' ');
    if (!command) throwError("Missing command");

    return { fields, command };
}

// CLI

if (process.argv.length < 3) throwError("No cron expression");

const cron = process.argv[2];
const { fields, command } = parseCronExpression(cron);

console.log("Command:", command);
console.log("minute     ", fields.minute);
console.log("hour       ", fields.hour);
console.log("dayOfMonth ", fields.dayOfMonth);
console.log("month      ", fields.month);
console.log("dayOfWeek  ", fields.dayOfWeek);

// Calculate next 5 runs
const now = new Date();
console.log("\nNext runs:");
getNextRuns(fields, now, 5).forEach(d => {
    console.log(d.toISOString());
});
