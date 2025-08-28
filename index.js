const fs = require("fs");

function decodeValue(str, base) {
  let result = 0n;
  let bigBase = BigInt(base);

  for (let i = 0; i < str.length; i++) {
    let ch = str[i].toLowerCase();
    let digit;

    if (ch >= "0" && ch <= "9") {
      digit = BigInt(ch.charCodeAt(0) - "0".charCodeAt(0));
    } else {
      digit = BigInt(ch.charCodeAt(0) - "a".charCodeAt(0) + 10);
    }

    result = result * bigBase + digit;
  }

  return result;
}

function gcd(a, b) {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) {
    [a, b] = [b, a % b];
  }
  return a;
}

// -------- Rational number helper --------
class Rational {
  constructor(num, den = 1n) {
    if (den === 0n) throw new Error("Zero denominator");
    if (den < 0n) {
      num = -num;
      den = -den;
    }
    const g = gcd(num, den);
    this.num = num / g;
    this.den = den / g;
  }

  add(other) {
    return new Rational(this.num * other.den + other.num * this.den,
                        this.den * other.den);
  }

  mul(other) {
    return new Rational(this.num * other.num,
                        this.den * other.den);
  }

  toString() {
    return this.den === 1n ? this.num.toString() : `${this.num}/${this.den}`;
  }
}

// -------- Main Program --------
function main() {
  const raw = fs.readFileSync("testcase1.json", "utf8");
  const data = JSON.parse(raw);

  const n = data.keys.n;
  const k = data.keys.k;

  // decode all points
  const points = [];
  for (let key in data) {
    if (key === "keys") continue;
    let base = parseInt(data[key].base);
    let value = data[key].value;
    let x = BigInt(key);
    let y = decodeValue(value, base);
    points.push({ x, y });
  }

  if (points.length < k) {
    console.log("Not enough points to solve.");
    return;
  }

  // use first k points
  const chosen = points.slice(0, k);

  // compute constant term C = P(0)
  let C = new Rational(0n, 1n);

  for (let i = 0; i < k; i++) {
    let xi = chosen[i].x;
    let yi = chosen[i].y;

    let li0 = new Rational(1n, 1n);

    for (let j = 0; j < k; j++) {
      if (i === j) continue;
      let xj = chosen[j].x;
      li0 = li0.mul(new Rational(-xj, xi - xj));
    }

    C = C.add(li0.mul(new Rational(yi, 1n)));
  }

  console.log("Constant C =", C.toString());
}

main();
