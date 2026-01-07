class Node {
  constructor(value) {
    this.value = value;
    this.left = null;
    this.right = null;
    this.height = 1;
  }
}

let root = null;
let lastInserted = null;

/* UTILITIES */
function height(n) { return n ? n.height : 0; }
function balance(n) { return n ? height(n.left) - height(n.right) : 0; }

/* ROTATIONS WITH ANIMATION */
function animate(node) {
  if (!node) return;
  node.dom.style.transform = "scale(1.2)";
  setTimeout(() => node.dom.style.transform = "scale(1)", 300);
}

/* RIGHT ROTATION */
function rotateRight(y) {
  let x = y.left;
  let T2 = x.right;

  x.right = y;
  y.left = T2;

  y.height = 1 + Math.max(height(y.left), height(y.right));
  x.height = 1 + Math.max(height(x.left), height(x.right));

  animate(x);
  animate(y);

  return x;
}

/* LEFT ROTATION */
function rotateLeft(x) {
  let y = x.right;
  let T2 = y.left;

  y.left = x;
  x.right = T2;

  x.height = 1 + Math.max(height(x.left), height(x.right));
  y.height = 1 + Math.max(height(y.left), height(y.right));

  animate(x);
  animate(y);

  return y;
}

/* INSERT */
function insert(node, value) {
  if (!node) {
    lastInserted = value;
    return new Node(value);
  }

  if (value < node.value) node.left = insert(node.left, value);
  else if (value > node.value) node.right = insert(node.right, value);
  else return node;

  node.height = 1 + Math.max(height(node.left), height(node.right));
  let b = balance(node);

  if (b > 1 && value < node.left.value) return rotateRight(node);
  if (b < -1 && value > node.right.value) return rotateLeft(node);
  if (b > 1 && value > node.left.value) {
    node.left = rotateLeft(node.left);
    return rotateRight(node);
  }
  if (b < -1 && value < node.right.value) {
    node.right = rotateRight(node.right);
    return rotateLeft(node);
  }

  return node;
}

/* DELETE */
function minValueNode(node) {
  while (node.left) node = node.left;
  return node;
}

function deleteVal(node, value) {
  if (!node) return node;

  if (value < node.value) node.left = deleteVal(node.left, value);
  else if (value > node.value) node.right = deleteVal(node.right, value);
  else {
    if (!node.left || !node.right)
      node = node.left || node.right;
    else {
      let temp = minValueNode(node.right);
      node.value = temp.value;
      node.right = deleteVal(node.right, temp.value);
    }
  }

  if (!node) return node;

  node.height = 1 + Math.max(height(node.left), height(node.right));
  let b = balance(node);

  if (b > 1 && balance(node.left) >= 0) return rotateRight(node);
  if (b > 1 && balance(node.left) < 0) {
    node.left = rotateLeft(node.left);
    return rotateRight(node);
  }
  if (b < -1 && balance(node.right) <= 0) return rotateLeft(node);
  if (b < -1 && balance(node.right) > 0) {
    node.right = rotateRight(node.right);
    return rotateLeft(node);
  }

  return node;
}

/* RENDER TREE */
function renderTree(node, container, level = 0) {
  if (!node) return;

  if (!container[level]) {
    container[level] = document.createElement("div");
    container[level].className = "level";
  }

  let div = document.createElement("div");
  div.className = "node";
  div.textContent = node.value;
  node.dom = div;

  if (node.value === lastInserted) div.classList.add("highlight");

  let bal = document.createElement("div");
  bal.className = "balance";
  bal.textContent = "BF: " + balance(node);
  div.appendChild(bal);

  container[level].appendChild(div);

  renderTree(node.left, container, level + 1);
  renderTree(node.right, container, level + 1);
}

/* TRAVERSALS */
function inorder(n, arr = []) {
  if (!n) return arr;
  inorder(n.left, arr);
  arr.push(n.value);
  inorder(n.right, arr);
  return arr;
}

function preorder(n, arr = []) {
  if (!n) return arr;
  arr.push(n.value);
  preorder(n.left, arr);
  preorder(n.right, arr);
  return arr;
}

function postorder(n, arr = []) {
  if (!n) return arr;
  postorder(n.left, arr);
  postorder(n.right, arr);
  arr.push(n.value);
  return arr;
}

function levelorder(root) {
  if (!root) return [];
  let q = [root], res = [];
  while (q.length) {
    let n = q.shift();
    res.push(n.value);
    if (n.left) q.push(n.left);
    if (n.right) q.push(n.right);
  }
  return res;
}

/* UI */
function insertNode() {
  let v = parseInt(document.getElementById("value").value);
  if (!isNaN(v)) {
    root = insert(root, v);
    draw();
  }
}

function deleteNode() {
  let v = parseInt(document.getElementById("value").value);
  if (!isNaN(v)) {
    root = deleteVal(root, v);
    draw();
  }
}

function draw() {
  let area = document.getElementById("tree-container");
  area.innerHTML = "";

  let levels = [];
  renderTree(root, levels);
  levels.forEach(l => area.appendChild(l));

  document.getElementById("inorder").textContent = inorder(root).join(", ");
  document.getElementById("preorder").textContent = preorder(root).join(", ");
  document.getElementById("postorder").textContent = postorder(root).join(", ");
  document.getElementById("levelorder").textContent = levelorder(root).join(", ");
}

/* DARK MODE */
function toggleTheme() {
  document.body.classList.toggle("dark");
  document.body.classList.toggle("light");
}
