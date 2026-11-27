---
title: "Mathematical Notation and Code Highlighting in Technical Writing"
date: 2026-11-18T14:30:00+08:00
draft: false
tags: ["mathematics", "katex", "programming"]
---

Technical essays frequently combine formal mathematical definitions with executable implementations. **Lugas** supports server-side or client-side KaTeX passthrough delimiters alongside zero-dependency Chroma syntax highlighting.

## Inline and Display Equations

For a discrete random variable $X$ with probability mass function $P(X = x_i)$, the Shannon entropy $H(X)$ is defined as:

$$
H(X) = -\sum_{i=1}^{n} P(x_i) \log_2 P(x_i)
$$

When comparing document vectors $\mathbf{u}$ and $\mathbf{v}$ in information retrieval, cosine similarity measures the angle between them:

\[
\text{similarity}(\mathbf{u}, \mathbf{v}) = \frac{\mathbf{u} \cdot \mathbf{v}}{\|\mathbf{u}\| \|\mathbf{v}\|} = \frac{\sum_{i=1}^{n} u_i v_i}{\sqrt{\sum_{i=1}^{n} u_i^2} \sqrt{\sum_{i=1}^{n} v_i^2}}
\]

You can also use parenthesized inline notation such as \(O(n \log n)\) for time complexity or \(\nabla f(x) = 0\) for stationary points without breaking line height.

---

## Code Blocks Across Languages

### Go: Concurrent Worker Pool

```go
package main

import (
	"fmt"
	"sync"
)

func worker(id int, jobs <-chan int, results chan<- int, wg *sync.WaitGroup) {
	defer wg.Done()
	for j := range jobs {
		results <- j * 2
		fmt.Printf("worker %d processed job %d\n", id, j)
	}
}

func main() {
	jobs := make(chan int, 3)
	results := make(chan int, 3)
	var wg sync.WaitGroup

	for w := 1; w <= 2; w++ {
		wg.Add(1)
		go worker(w, jobs, results, &wg)
	}

	for j := 1; j <= 3; j++ {
		jobs <- j
	}
	close(jobs)

	wg.Wait()
	close(results)
}
```

### Python: Cosine Similarity Implementation

```python
import math
from typing import Sequence


def cosine_similarity(u: Sequence[float], v: Sequence[float]) -> float:
    if len(u) != len(v):
        raise ValueError("Vectors must share the same dimension.")

    dot = sum(a * b for a, b in zip(u, v))
    norm_u = math.sqrt(sum(a * a for a in u))
    norm_v = math.sqrt(sum(b * b for b in v))

    if norm_u == 0.0 or norm_v == 0.0:
        return 0.0

    return dot / (norm_u * norm_v)
```