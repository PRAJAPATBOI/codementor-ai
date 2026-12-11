export const QUESTIONS = {
  c: [
    {
      id: "c-even-odd",
      title: "1. Even or Odd Number",
      difficulty: "Beginner",
      concept: "Modulo Operator & Conditional Statements (if-else)",
      description: "Write a C program that reads an integer from the user and prints 'Even' if the number is divisible by 2, otherwise prints 'Odd'.",
      sampleInput: "7",
      sampleOutput: "Odd",
      starterCode: `#include <stdio.h>

int main() {
    int num;
    // Read input and check if num is even or odd
    
    return 0;
}`,
      indirectHints: [
        "Think about what remainder you get when any even number is divided by 2.",
        "In C, the % (modulo) operator gives the remainder of integer division. How can you use it inside an if condition?",
        "Make sure you use scanf with the & address-of operator to store input into num, and check equality with == instead of =.",
      ],
    },
    {
      id: "c-sum-natural",
      title: "2. Sum of First N Natural Numbers",
      difficulty: "Beginner",
      concept: "Loops (for / while) & Accumulator Variables",
      description: "Write a C program that takes a positive integer N and prints the sum of all numbers from 1 to N.",
      sampleInput: "5",
      sampleOutput: "15",
      starterCode: `#include <stdio.h>

int main() {
    int n, sum = 0;
    // Read n and calculate sum from 1 to n
    
    return 0;
}`,
      indirectHints: [
        "Start with a variable initialized to 0 so it doesn't hold garbage memory values, then add each number one by one.",
        "Which loop structure lets you step through integers starting at 1 up to and including n?",
        "Check your loop boundary: using < n instead of <= n will miss the last number N.",
      ],
    },
    {
      id: "c-factorial",
      title: "3. Factorial of a Number",
      difficulty: "Intermediate",
      concept: "Iteration, Multiplication Accumulator & Edge Cases",
      description: "Write a C program to compute and print the factorial of a non-negative integer N (N!). Remember that 0! is 1.",
      sampleInput: "4",
      sampleOutput: "24",
      starterCode: `#include <stdio.h>

int main() {
    int n;
    long long fact = 1;
    // Compute factorial of n
    
    return 0;
}`,
      indirectHints: [
        "Unlike addition where you start an accumulator at 0, what should the starting value be when multiplying numbers repeatedly?",
        "Trace your logic when N = 0: if your loop runs from 1 to N, does fact stay 1 automatically?",
        "Factorials grow very fast\u2014notice why fact is declared as long long instead of int.",
      ],
    },
    {
      id: "c-largest-of-three",
      title: "4. Largest of Three Numbers",
      difficulty: "Beginner",
      concept: "Relational & Logical Operators (&&)",
      description: "Write a C program that reads three space-separated integers and prints the largest among them.",
      sampleInput: "14 29 19",
      sampleOutput: "29",
      starterCode: `#include <stdio.h>

int main() {
    int a, b, c;
    // Read three integers and print the largest
    
    return 0;
}`,
      indirectHints: [
        "How do you verify that a number 'a' is greater than or equal to both 'b' and 'c' at the same time?",
        "Use the logical AND operator (&&) to combine two comparisons inside an if-else if ladder.",
        "Consider edge cases where two or all three numbers are equal (e.g., 10 10 5).",
      ],
    },
    {
      id: "c-leap-year",
      title: "5. Leap Year Checker",
      difficulty: "Beginner",
      concept: "Compound Boolean Conditions",
      description: "Write a C program that reads a year and prints 'Leap Year' if it is a leap year, otherwise prints 'Not a Leap Year'.",
      sampleInput: "2024",
      sampleOutput: "Leap Year",
      starterCode: `#include <stdio.h>

int main() {
    int year;
    // Check whether year is a leap year
    
    return 0;
}`,
      indirectHints: [
        "A year is a leap year if it is divisible by 400, OR if it is divisible by 4 and NOT divisible by 100.",
        "Use % 400 == 0, % 4 == 0, and % 100 != 0 with parentheses to group the conditions clearly.",
        "Test your condition against century years like 1900 (Not a Leap Year) and 2000 (Leap Year).",
      ],
    },
    {
      id: "c-reverse-number",
      title: "6. Reverse an Integer",
      difficulty: "Beginner",
      concept: "While Loop & Digit Extraction (% and /)",
      description: "Write a C program that reads a positive integer and prints its digits in reverse order.",
      sampleInput: "1234",
      sampleOutput: "4321",
      starterCode: `#include <stdio.h>

int main() {
    int n, rev = 0;
    // Reverse the digits of n
    
    return 0;
}`,
      indirectHints: [
        "You can extract the last digit of any integer using n % 10, and remove the last digit using n / 10.",
        "To append an extracted digit to the reversed number, multiply rev by 10 before adding the new digit.",
        "Continue the while loop as long as n > 0.",
      ],
    },
    {
      id: "c-palindrome-number",
      title: "7. Palindrome Number Check",
      difficulty: "Beginner",
      concept: "Preserving Original Input & While Loop",
      description: "Write a C program that checks whether a given positive integer reads the same forward and backward. Print 'Palindrome' or 'Not Palindrome'.",
      sampleInput: "121",
      sampleOutput: "Palindrome",
      starterCode: `#include <stdio.h>

int main() {
    int n;
    // Check if n is a palindrome
    
    return 0;
}`,
      indirectHints: [
        "If you modify n directly while reversing its digits, what will n become at the end of the loop?",
        "Save a copy of the original number in another variable (like original = n) before starting the while loop.",
        "Compare the reversed number with your saved original copy using ==.",
      ],
    },
    {
      id: "c-sum-of-digits",
      title: "8. Sum of Digits",
      difficulty: "Beginner",
      concept: "Arithmetic Operators (% and /) in Loops",
      description: "Write a C program that takes a non-negative integer and prints the sum of all its digits.",
      sampleInput: "456",
      sampleOutput: "15",
      starterCode: `#include <stdio.h>

int main() {
    int n, sum = 0;
    // Calculate sum of digits of n
    
    return 0;
}`,
      indirectHints: [
        "Repeatedly extract the rightmost digit using n % 10 and add it to sum.",
        "Shrink n by one digit on each step using integer division: n = n / 10.",
        "Stop when n reaches 0, then print sum.",
      ],
    },
    {
      id: "c-count-digits",
      title: "9. Count Number of Digits",
      difficulty: "Beginner",
      concept: "Do-While / While Loop & Zero Edge Case",
      description: "Write a C program that reads a non-negative integer and prints how many digits it contains.",
      sampleInput: "90812",
      sampleOutput: "5",
      starterCode: `#include <stdio.h>

int main() {
    int n, count = 0;
    // Count total digits in n
    
    return 0;
}`,
      indirectHints: [
        "Each integer division by 10 removes one digit from the number.",
        "Think carefully about the input 0: how many digits does 0 have?",
        "A do-while loop naturally executes once even when n is 0, giving a count of 1.",
      ],
    },
    {
      id: "c-multiplication-table",
      title: "10. Multiplication Table",
      difficulty: "Beginner",
      concept: "Formatted Output (printf) & For Loop",
      description: "Write a C program that reads an integer N and prints its multiplication table from 1 to 10 in the format 'N x i = result' on separate lines.",
      sampleInput: "5",
      sampleOutput: "5 x 1 = 5\n5 x 2 = 10\n5 x 3 = 15\n5 x 4 = 20\n5 x 5 = 25\n5 x 6 = 30\n5 x 7 = 35\n5 x 8 = 40\n5 x 9 = 45\n5 x 10 = 50",
      starterCode: `#include <stdio.h>

int main() {
    int n;
    // Print multiplication table of n from 1 to 10
    
    return 0;
}`,
      indirectHints: [
        "Use a for loop with counter i running from 1 to 10 inclusive.",
        "Match the exact spacing in printf: \"%d x %d = %d\\n\".",
        "Remember the newline character \\n at the end of each line so outputs don't merge.",
      ],
    },
    {
      id: "c-prime-check",
      title: "11. Prime Number Check",
      difficulty: "Intermediate",
      concept: "Flag Variables, Loop Optimization & Break",
      description: "Write a C program that reads an integer N and prints 'Prime' if N is a prime number, otherwise prints 'Not Prime'.",
      sampleInput: "17",
      sampleOutput: "Prime",
      starterCode: `#include <stdio.h>

int main() {
    int n, isPrime = 1;
    // Check if n is prime
    
    return 0;
}`,
      indirectHints: [
        "Numbers less than or equal to 1 are never prime by definition.",
        "Check if any integer i from 2 up to n / 2 (or sqrt(n)) divides n evenly (n % i == 0).",
        "If you find a divisor, set isPrime = 0 and use break to exit the loop early.",
      ],
    },
    {
      id: "c-fibonacci",
      title: "12. Print First N Fibonacci Terms",
      difficulty: "Intermediate",
      concept: "State Transition Variables in Loops",
      description: "Write a C program that reads a positive integer N and prints the first N terms of the Fibonacci series starting from 0 and 1, separated by spaces.",
      sampleInput: "6",
      sampleOutput: "0 1 1 2 3 5",
      starterCode: `#include <stdio.h>

int main() {
    int n;
    // Print first n Fibonacci numbers
    
    return 0;
}`,
      indirectHints: [
        "Track two variables: t1 = 0 and t2 = 1. Each new term is next = t1 + t2.",
        "After printing t1, shift your variables forward: t1 = t2, and t2 = next.",
        "Pay attention to spacing so there are no missing spaces between numbers.",
      ],
    },
    {
      id: "c-armstrong",
      title: "13. Armstrong Number (3-Digit)",
      difficulty: "Intermediate",
      concept: "Digit Decomposition & Cube Summation",
      description: "Write a C program that checks whether a 3-digit integer is an Armstrong number (sum of cubes of its digits equals the number itself). Print 'Armstrong' or 'Not Armstrong'.",
      sampleInput: "153",
      sampleOutput: "Armstrong",
      starterCode: `#include <stdio.h>

int main() {
    int n;
    // Check if n is a 3-digit Armstrong number
    
    return 0;
}`,
      indirectHints: [
        "Store a copy of n before extracting its digits so you can compare at the end.",
        "For each digit d = temp % 10, add d * d * d to your sum variable.",
        "Avoid floating-point pow() issues in C by multiplying d * d * d directly with integers.",
      ],
    },
    {
      id: "c-gcd",
      title: "14. GCD of Two Numbers",
      difficulty: "Intermediate",
      concept: "Euclidean Algorithm & While Loop",
      description: "Write a C program that reads two positive integers and prints their Greatest Common Divisor (GCD).",
      sampleInput: "48 18",
      sampleOutput: "6",
      starterCode: `#include <stdio.h>

int main() {
    int a, b;
    // Compute and print GCD of a and b
    
    return 0;
}`,
      indirectHints: [
        "The Euclidean algorithm repeatedly replaces (a, b) with (b, a % b) until b becomes 0.",
        "Inside a while (b != 0) loop, store rem = a % b, then set a = b and b = rem.",
        "When b reaches 0, the remaining value in a is the GCD.",
      ],
    },
    {
      id: "c-lcm",
      title: "15. LCM of Two Numbers",
      difficulty: "Intermediate",
      concept: "Mathematical Identity (GCD * LCM = a * b)",
      description: "Write a C program that reads two positive integers and prints their Least Common Multiple (LCM).",
      sampleInput: "12 15",
      sampleOutput: "60",
      starterCode: `#include <stdio.h>

int main() {
    int a, b;
    // Compute and print LCM of a and b
    
    return 0;
}`,
      indirectHints: [
        "Recall the mathematical relationship: LCM(a, b) = (a * b) / GCD(a, b).",
        "Keep copies of the original a and b before computing their GCD.",
        "Divide before multiplying\u2014(a / gcd) * b\u2014to reduce the risk of integer overflow.",
      ],
    },
    {
      id: "c-power-loop",
      title: "16. Power of a Number (Without pow)",
      difficulty: "Beginner",
      concept: "Exponentiation via Loop",
      description: "Write a C program that reads a base integer B and a non-negative exponent E, and prints B raised to the power E without using <math.h>.",
      sampleInput: "2 5",
      sampleOutput: "32",
      starterCode: `#include <stdio.h>

int main() {
    int base, exp;
    long long result = 1;
    // Compute base^exp
    
    return 0;
}`,
      indirectHints: [
        "Any number raised to the power 0 is 1, which matches result = 1 initially.",
        "Multiply result by base inside a loop that repeats exp times.",
        "Make sure your loop does not run when exp is 0.",
      ],
    },
    {
      id: "c-right-triangle-pattern",
      title: "17. Right-Angled Star Triangle",
      difficulty: "Beginner",
      concept: "Nested For Loops",
      description: "Write a C program that reads an integer N and prints a right-angled triangle of '*' characters with N rows.",
      sampleInput: "4",
      sampleOutput: "*\n**\n***\n****",
      starterCode: `#include <stdio.h>

int main() {
    int n;
    // Print right-angled triangle pattern of height n
    
    return 0;
}`,
      indirectHints: [
        "Use an outer loop for rows (i from 1 to n) and an inner loop for columns (j from 1 to i).",
        "Print '*' inside the inner loop without a newline.",
        "Print '\\n' in the outer loop after the inner loop finishes each row.",
      ],
    },
    {
      id: "c-array-sum-avg",
      title: "18. Sum and Average of Array Elements",
      difficulty: "Beginner",
      concept: "1D Arrays, Traversal & Type Casting",
      description: "Write a C program that reads N followed by N integers, and prints their sum and average (rounded to 2 decimal places) separated by a space.",
      sampleInput: "4\n10 20 30 40",
      sampleOutput: "100 25.00",
      starterCode: `#include <stdio.h>

int main() {
    int n;
    // Read n elements into an array, then print sum and average
    
    return 0;
}`,
      indirectHints: [
        "In C, dividing two integers (sum / n) performs integer division and drops decimals.",
        "Cast sum to double or float\u2014e.g., (double)sum / n\u2014before dividing.",
        "Use %.2f in printf to format the average to exactly two decimal places.",
      ],
    },
    {
      id: "c-array-max-min",
      title: "19. Find Maximum and Minimum in Array",
      difficulty: "Beginner",
      concept: "1D Array Indexing & Comparison",
      description: "Write a C program that reads N followed by N integers, and prints the maximum and minimum values separated by a space.",
      sampleInput: "5\n12 -4 56 7 23",
      sampleOutput: "56 -4",
      starterCode: `#include <stdio.h>

int main() {
    int n;
    // Find max and min in the array
    
    return 0;
}`,
      indirectHints: [
        "Initialize both max and min to arr[0] after reading the array elements (not to 0, since numbers can be negative).",
        "Loop from index 1 to n - 1, updating max if arr[i] > max and min if arr[i] < min.",
        "Print max first, followed by a space, then min.",
      ],
    },
    {
      id: "c-linear-search",
      title: "20. Linear Search in an Array",
      difficulty: "Beginner",
      concept: "Array Searching & Index Tracking",
      description: "Write a C program that reads N, followed by N integers, and a target key K. Print the 0-based index of the first occurrence of K, or -1 if not found.",
      sampleInput: "5\n10 25 30 45 50\n30",
      sampleOutput: "2",
      starterCode: `#include <stdio.h>

int main() {
    int n, key;
    // Search for key in the array and print its 0-based index or -1
    
    return 0;
}`,
      indirectHints: [
        "Initialize an index variable to -1 before starting the search loop.",
        "Check each element arr[i] == key from i = 0 to n - 1.",
        "As soon as you find a match, save i and break out of the loop so you return the first occurrence.",
      ],
    },
    {
      id: "c-reverse-array",
      title: "21. Reverse an Array In-Place",
      difficulty: "Intermediate",
      concept: "Two-Pointer Swapping in Arrays",
      description: "Write a C program that reads N followed by N integers, reverses the array in-place, and prints the reversed elements separated by spaces.",
      sampleInput: "5\n1 2 3 4 5",
      sampleOutput: "5 4 3 2 1",
      starterCode: `#include <stdio.h>

int main() {
    int n;
    // Read array, reverse it in-place, and print
    
    return 0;
}`,
      indirectHints: [
        "Use two indices: left = 0 and right = n - 1.",
        "Swap arr[left] and arr[right] using a temporary variable, then move left++ and right--.",
        "Stop swapping once left >= right; otherwise you will swap elements back to their original order!",
      ],
    },
    {
      id: "c-second-largest",
      title: "22. Second Largest Element in Array",
      difficulty: "Intermediate",
      concept: "Single-Pass Tracking & Edge Cases",
      description: "Write a C program that reads N (N >= 2) followed by N distinct integers, and prints the second largest element.",
      sampleInput: "5\n10 40 20 50 30",
      sampleOutput: "40",
      starterCode: `#include <stdio.h>

int main() {
    int n;
    // Find and print the second largest element
    
    return 0;
}`,
      indirectHints: [
        "Include <limits.h> and initialize first = INT_MIN and second = INT_MIN.",
        "When arr[i] > first, update second = first BEFORE setting first = arr[i].",
        "Also handle the case where arr[i] is smaller than first but greater than second.",
      ],
    },
    {
      id: "c-bubble-sort",
      title: "23. Bubble Sort (Ascending Order)",
      difficulty: "Intermediate",
      concept: "Nested Loops & Adjacent Swapping",
      description: "Write a C program that reads N followed by N integers, sorts them in ascending order using Bubble Sort, and prints the sorted array.",
      sampleInput: "5\n64 34 25 12 22",
      sampleOutput: "12 22 25 34 64",
      starterCode: `#include <stdio.h>

int main() {
    int n;
    // Sort the array using Bubble Sort
    
    return 0;
}`,
      indirectHints: [
        "In each pass, compare adjacent elements arr[j] and arr[j + 1], swapping them if arr[j] > arr[j + 1].",
        "Watch your inner loop upper bound: j < n - i - 1 prevents accessing arr[n] out of bounds.",
        "Print all elements separated by a single space after sorting completes.",
      ],
    },
    {
      id: "c-string-length",
      title: "24. String Length Without strlen()",
      difficulty: "Beginner",
      concept: "Char Arrays & Null Terminator ('\\0')",
      description: "Write a C program that reads a single word (no spaces) and prints its length without using <string.h>.",
      sampleInput: "Programming",
      sampleOutput: "11",
      starterCode: `#include <stdio.h>

int main() {
    char str[100];
    int len = 0;
    // Read word and compute its length manually
    
    return 0;
}`,
      indirectHints: [
        "In C, every string ends with the null character '\\0'.",
        "Use a while loop checking str[len] != '\\0' and increment len by 1 on each character.",
        "Remember that scanf(\"%99s\", str) does not require & because an array name already decays to a pointer.",
      ],
    },
    {
      id: "c-string-vowels-consonants",
      title: "25. Count Vowels and Consonants in a String",
      difficulty: "Intermediate",
      concept: "Character Classification & ASCII Ranges",
      description: "Write a C program that reads a single word containing alphabetic characters and prints the number of vowels and consonants separated by a space.",
      sampleInput: "CodeMentor",
      sampleOutput: "4 6",
      starterCode: `#include <stdio.h>

int main() {
    char str[100];
    int vowels = 0, consonants = 0;
    // Count vowels and consonants in str
    
    return 0;
}`,
      indirectHints: [
        "Check both lowercase ('a','e','i','o','u') and uppercase ('A','E','I','O','U') vowels.",
        "Verify that a character is an alphabet letter ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')) before counting it as a consonant.",
        "Loop until str[i] == '\\0'.",
      ],
    },
    {
      id: "c-string-palindrome",
      title: "26. Palindrome String Check",
      difficulty: "Intermediate",
      concept: "Two-Pointer String Comparison",
      description: "Write a C program that reads a lowercase word and prints 'Palindrome' if it reads the same backward, otherwise 'Not Palindrome'.",
      sampleInput: "level",
      sampleOutput: "Palindrome",
      starterCode: `#include <stdio.h>
#include <string.h>

int main() {
    char str[100];
    // Check if str is a palindrome
    
    return 0;
}`,
      indirectHints: [
        "Find the length using strlen(str), then set left = 0 and right = len - 1.",
        "Compare str[left] and str[right] while left < right. If they differ, it is not a palindrome.",
        "Use a flag variable (e.g., isPal = 1) to track whether any mismatch occurred.",
      ],
    },
    {
      id: "c-matrix-diagonal-sum",
      title: "27. Main Diagonal Sum of a Square Matrix",
      difficulty: "Intermediate",
      concept: "2D Arrays & Nested Traversal",
      description: "Write a C program that reads an integer N followed by an N x N integer matrix, and prints the sum of its main diagonal elements.",
      sampleInput: "3\n1 2 3\n4 5 6\n7 8 9",
      sampleOutput: "15",
      starterCode: `#include <stdio.h>

int main() {
    int n;
    // Read n x n matrix and sum main diagonal elements
    
    return 0;
}`,
      indirectHints: [
        "An element lies on the main diagonal when its row index equals its column index (i == j).",
        "You can add mat[i][i] in a single loop from i = 0 to n - 1 after reading the matrix.",
        "Declare the 2D array with sufficient capacity, such as int mat[20][20].",
      ],
    },
    {
      id: "c-matrix-transpose",
      title: "28. Transpose of a Matrix",
      difficulty: "Intermediate",
      concept: "2D Array Index Swapping",
      description: "Write a C program that reads rows R and columns C followed by an R x C matrix, and prints its C x R transpose.",
      sampleInput: "2 3\n1 2 3\n4 5 6",
      sampleOutput: "1 4\n2 5\n3 6",
      starterCode: `#include <stdio.h>

int main() {
    int r, c;
    // Read r x c matrix and print its transpose
    
    return 0;
}`,
      indirectHints: [
        "In a transposed matrix, rows become columns and columns become rows: transpose[j][i] = mat[i][j].",
        "When printing, the outer loop should iterate over columns (j from 0 to c - 1) and the inner loop over rows (i from 0 to r - 1).",
        "Print a newline after finishing each row of the transposed output.",
      ],
    },
    {
      id: "c-swap-pointers",
      title: "29. Swap Two Numbers Using Pointers",
      difficulty: "Advanced",
      concept: "Pointers, Dereferencing (*) & Pass-by-Reference",
      description: "Write a C program with a function void swap(int *a, int *b) that swaps two integers using pointers, then prints the swapped values.",
      sampleInput: "15 42",
      sampleOutput: "42 15",
      starterCode: `#include <stdio.h>

void swap(int *a, int *b) {
    // Swap values pointed to by a and b
}

int main() {
    int x, y;
    scanf("%d %d", &x, &y);
    swap(&x, &y);
    printf("%d %d\\n", x, y);
    return 0;
}`,
      indirectHints: [
        "Inside swap(), *a accesses the integer stored at the memory address held by pointer a.",
        "Use a temporary integer variable: int temp = *a; *a = *b; *b = temp;",
        "Notice how main() passes &x and &y so swap() modifies the original variables directly.",
      ],
    },
    {
      id: "c-recursive-fibonacci",
      title: "30. Nth Fibonacci Number Using Recursion",
      difficulty: "Advanced",
      concept: "Recursion & Base Cases",
      description: "Write a C program with a recursive function int fib(int n) that returns the Nth Fibonacci number (0-indexed: fib(0)=0, fib(1)=1).",
      sampleInput: "7",
      sampleOutput: "13",
      starterCode: `#include <stdio.h>

int fib(int n) {
    // Return nth Fibonacci number recursively
}

int main() {
    int n;
    scanf("%d", &n);
    printf("%d\\n", fib(n));
    return 0;
}`,
      indirectHints: [
        "Every recursive function needs base cases to stop infinite recursion: handle n == 0 and n == 1.",
        "For n > 1, return fib(n - 1) + fib(n - 2).",
        "Trace fib(3) by hand to verify it returns fib(2) + fib(1) = 1 + 1 = 2.",
      ],
    },
  ],
  python: [
    {
      id: "py-even-odd",
      title: "1. Even or Odd Number",
      difficulty: "Beginner",
      concept: "Type Casting (int), Modulo (%) & Indentation",
      description: "Write a Python program that takes an integer input from the user and prints 'Even' if it is divisible by 2, otherwise prints 'Odd'.",
      sampleInput: "8",
      sampleOutput: "Even",
      starterCode: `# Read an integer from the user
num = int(input())

# Check if num is even or odd
`,
      indirectHints: [
        "input() in Python always returns text (a string). Make sure it is converted to an integer before doing math.",
        "How do you check the remainder after dividing by 2 in Python? Remember to end your if and else lines with a colon (:).",
        "Check your indentation\u2014statements inside an if or else block must be indented consistently (usually 4 spaces).",
      ],
    },
    {
      id: "py-vowel-count",
      title: "2. Count Vowels in a String",
      difficulty: "Beginner",
      concept: "String Iteration & Membership Operator (in)",
      description: "Write a Python program that reads a word or sentence and prints the total number of vowels (a, e, i, o, u \u2014 both uppercase and lowercase).",
      sampleInput: "CodeMentor",
      sampleOutput: "4",
      starterCode: `text = input()
count = 0

# Count vowels in text
`,
      indirectHints: [
        "In Python, you can loop directly over every character in a string using a for loop.",
        "What happens if the input contains uppercase letters like 'A' or 'E'? Converting the string with .lower() can simplify your check.",
        "Python's 'in' keyword lets you test if a character belongs to a collection like 'aeiou' in a single readable condition.",
      ],
    },
    {
      id: "py-reverse-list",
      title: "3. Find Largest Element Without max()",
      difficulty: "Intermediate",
      concept: "Lists, Comparison Logic & Loop State",
      description: "Given a list of space-separated integers, find and print the largest number without using Python's built-in max() function.",
      sampleInput: "12 45 7 89 23",
      sampleOutput: "89",
      starterCode: `numbers = list(map(int, input().split()))

# Find the largest number manually
`,
      indirectHints: [
        "Instead of starting your 'largest' tracker at 0 (which fails if all numbers are negative), what element already in the list makes a safe starting point?",
        "As you iterate through each number in the list, when should your 'largest' variable be updated?",
        "Double-check that your print statement is outside the loop so you only print the final answer once.",
      ],
    },
    {
      id: "py-sum-natural",
      title: "4. Sum of First N Natural Numbers",
      difficulty: "Beginner",
      concept: "range() Function & Accumulator Pattern",
      description: "Write a Python program that reads a positive integer N and prints the sum of all integers from 1 to N.",
      sampleInput: "10",
      sampleOutput: "55",
      starterCode: `n = int(input())
total = 0

# Calculate sum from 1 to n
`,
      indirectHints: [
        "Remember that Python's range(1, n) stops at n - 1, excluding n itself.",
        "Use range(1, n + 1) to include N in the iteration.",
        "Add each value to total using total += i and print total after the loop.",
      ],
    },
    {
      id: "py-factorial",
      title: "5. Factorial of a Number",
      difficulty: "Beginner",
      concept: "For Loop & Multiplication Accumulator",
      description: "Write a Python program that reads a non-negative integer N and prints N! (factorial of N) without using math.factorial().",
      sampleInput: "5",
      sampleOutput: "120",
      starterCode: `n = int(input())
fact = 1

# Compute factorial of n
`,
      indirectHints: [
        "Initialize fact to 1 so that 0! naturally evaluates to 1 even when the loop doesn't execute.",
        "Loop from 1 to n + 1 and multiply fact *= i on each step.",
        "Python integers automatically handle arbitrarily large values without overflow.",
      ],
    },
    {
      id: "py-leap-year",
      title: "6. Leap Year Checker",
      difficulty: "Beginner",
      concept: "Boolean Logic (and / or / not)",
      description: "Write a Python program that reads a year and prints 'Leap Year' if it is a leap year, otherwise prints 'Not a Leap Year'.",
      sampleInput: "2000",
      sampleOutput: "Leap Year",
      starterCode: `year = int(input())

# Check if year is a leap year
`,
      indirectHints: [
        "A leap year is divisible by 400, or divisible by 4 and not divisible by 100.",
        "In Python, use the keywords 'and', 'or', and 'not' rather than && or ||.",
        "Verify your logic on 1900 (Not a Leap Year) and 2024 (Leap Year).",
      ],
    },
    {
      id: "py-palindrome-string",
      title: "7. Palindrome String Checker",
      difficulty: "Beginner",
      concept: "String Slicing ([::-1]) & Case Normalization",
      description: "Write a Python program that reads a word and prints 'Palindrome' if it reads the same forward and backward (case-insensitive), else 'Not Palindrome'.",
      sampleInput: "Radar",
      sampleOutput: "Palindrome",
      starterCode: `word = input().strip()

# Check if word is a palindrome
`,
      indirectHints: [
        "Convert word to lowercase using .lower() so 'Radar' matches 'radar'.",
        "Python slice syntax s[::-1] produces a reversed copy of string s.",
        "Compare cleaned == cleaned[::-1] in an if-else statement.",
      ],
    },
    {
      id: "py-sum-of-digits",
      title: "8. Sum of Digits of an Integer",
      difficulty: "Beginner",
      concept: "String Conversion vs Floor Division (//)",
      description: "Write a Python program that reads a non-negative integer and prints the sum of its digits.",
      sampleInput: "987",
      sampleOutput: "24",
      starterCode: `n = int(input())

# Compute and print the sum of digits of n
`,
      indirectHints: [
        "You can either extract digits with % 10 and // 10 in a while loop, or iterate over str(n).",
        "If using integer math, remember Python uses // for integer floor division (not /).",
        "If iterating over characters of str(n), convert each character back with int(ch) before adding.",
      ],
    },
    {
      id: "py-prime-check",
      title: "9. Prime Number Check",
      difficulty: "Intermediate",
      concept: "For-Else Construct & Modulo",
      description: "Write a Python program that reads an integer N and prints 'Prime' if N is prime, otherwise prints 'Not Prime'.",
      sampleInput: "29",
      sampleOutput: "Prime",
      starterCode: `n = int(input())

# Check if n is a prime number
`,
      indirectHints: [
        "Any integer <= 1 is not prime\u2014handle that condition first.",
        "Test divisors i from 2 up to int(n ** 0.5) + 1.",
        "If n % i == 0 for any i, it is not prime and you can break immediately.",
      ],
    },
    {
      id: "py-fibonacci",
      title: "10. First N Fibonacci Numbers",
      difficulty: "Beginner",
      concept: "Tuple Unpacking & Sequence Generation",
      description: "Write a Python program that reads a positive integer N and prints the first N Fibonacci numbers separated by spaces.",
      sampleInput: "7",
      sampleOutput: "0 1 1 2 3 5 8",
      starterCode: `n = int(input())

# Generate and print the first n Fibonacci numbers
`,
      indirectHints: [
        "Start with a, b = 0, 1 and repeat n times.",
        "Python allows clean simultaneous updates: a, b = b, a + b.",
        "Collect terms in a list or print with end=' ' to format them on one line.",
      ],
    },
    {
      id: "py-fizzbuzz",
      title: "11. FizzBuzz Sequence",
      difficulty: "Beginner",
      concept: "Elif Ordering & Divisibility",
      description: "Write a Python program that reads N and prints numbers from 1 to N on separate lines, replacing multiples of 3 with 'Fizz', multiples of 5 with 'Buzz', and multiples of both with 'FizzBuzz'.",
      sampleInput: "5",
      sampleOutput: "1\n2\nFizz\n4\nBuzz",
      starterCode: `n = int(input())

# Print FizzBuzz from 1 to n
`,
      indirectHints: [
        "Think about the order of your if / elif checks: what happens if you check i % 3 == 0 before i % 15 == 0?",
        "Always test divisibility by both 3 and 5 first so 'FizzBuzz' isn't shadowed.",
        "Use range(1, n + 1) to iterate through all numbers up to N.",
      ],
    },
    {
      id: "py-reverse-words",
      title: "12. Reverse Words in a Sentence",
      difficulty: "Beginner",
      concept: "String split() and join()",
      description: "Write a Python program that reads a sentence and prints the words in reverse order separated by a single space.",
      sampleInput: "Learn Python with CodeMentor",
      sampleOutput: "CodeMentor with Python Learn",
      starterCode: `sentence = input()

# Reverse the order of words in sentence
`,
      indirectHints: [
        "Calling .split() with no arguments splits a string by whitespace into a list of words.",
        "Reverse the list of words using slicing ([::-1]) or reversed().",
        "Join the reversed list back into a single string with ' '.join(words).",
      ],
    },
    {
      id: "py-remove-duplicates",
      title: "13. Remove Duplicates Preserving Order",
      difficulty: "Intermediate",
      concept: "List Membership & Order Preservation",
      description: "Write a Python program that reads space-separated integers and prints unique elements in their original order of appearance.",
      sampleInput: "4 2 4 5 2 3 5",
      sampleOutput: "4 2 5 3",
      starterCode: `nums = list(map(int, input().split()))

# Remove duplicates while preserving order
`,
      indirectHints: [
        "Converting directly to set(nums) removes duplicates, but sets do not guarantee original order.",
        "Maintain an empty list unique = [] and only append x if x not in unique.",
        "Print the resulting elements separated by spaces using print(*unique).",
      ],
    },
    {
      id: "py-second-largest",
      title: "14. Second Largest Unique Number",
      difficulty: "Intermediate",
      concept: "Sets, Sorting & Negative Indexing",
      description: "Write a Python program that reads space-separated integers (with at least 2 distinct values) and prints the second largest unique number.",
      sampleInput: "10 50 20 50 40",
      sampleOutput: "40",
      starterCode: `nums = list(map(int, input().split()))

# Find and print the second largest unique number
`,
      indirectHints: [
        "Notice that duplicate maximums (like two 50s) should not make 50 the second largest.",
        "Deduplicate the numbers using set(nums), then sort the unique values.",
        "Access the second-to-last element of a sorted list with index [-2].",
      ],
    },
    {
      id: "py-anagram-check",
      title: "15. Anagram Checker",
      difficulty: "Beginner",
      concept: "sorted() on Strings & Normalization",
      description: "Write a Python program that reads two words on separate lines and prints 'Anagram' if they contain the exact same letters (case-insensitive), otherwise 'Not Anagram'.",
      sampleInput: "Listen\nSilent",
      sampleOutput: "Anagram",
      starterCode: `s1 = input().strip()
s2 = input().strip()

# Check if s1 and s2 are anagrams
`,
      indirectHints: [
        "Normalize both strings with .lower() so uppercase and lowercase letters match.",
        "Two words are anagrams if sorting their characters produces identical lists: sorted(s1) == sorted(s2).",
        "Make sure to strip trailing spaces before comparing.",
      ],
    },
    {
      id: "py-char-frequency",
      title: "16. Character Frequency Counter",
      difficulty: "Intermediate",
      concept: "Dictionaries & .get() Pattern",
      description: "Write a Python program that reads a lowercase word and prints each unique character and its count as 'char:count' in order of first appearance, separated by spaces.",
      sampleInput: "banana",
      sampleOutput: "b:1 a:3 n:2",
      starterCode: `word = input().strip()
freq = {}

# Count frequency of each character
`,
      indirectHints: [
        "Python dictionaries preserve insertion order, making them ideal for tracking first-seen character counts.",
        "Update counts cleanly using freq[ch] = freq.get(ch, 0) + 1.",
        "Iterate over freq.items() and format each pair as f'{ch}:{count}'.",
      ],
    },
    {
      id: "py-two-sum",
      title: "17. Two Sum Indices",
      difficulty: "Intermediate",
      concept: "Hash Map Lookup (O(n)) & enumerate()",
      description: "Given a list of space-separated integers on line 1 and a target integer on line 2, print the 0-based indices (i j) of the two numbers that add up to target.",
      sampleInput: "2 7 11 15\n9",
      sampleOutput: "0 1",
      starterCode: `nums = list(map(int, input().split()))
target = int(input())

# Find two indices whose values sum to target
`,
      indirectHints: [
        "For each number num at index i, you need to know if complement = target - num has been seen earlier.",
        "Store previously seen numbers in a dictionary mapping value -> index.",
        "Using enumerate(nums) gives you both the index i and value num cleanly in one loop.",
      ],
    },
    {
      id: "py-armstrong",
      title: "18. General N-Digit Armstrong Number",
      difficulty: "Intermediate",
      concept: "List Comprehension & Power Operator (**)",
      description: "Write a Python program that reads a positive integer N and prints 'Armstrong' if the sum of each digit raised to the total number of digits equals N, else 'Not Armstrong'.",
      sampleInput: "9474",
      sampleOutput: "Armstrong",
      starterCode: `n = int(input())

# Check if n is an Armstrong number
`,
      indirectHints: [
        "Convert n to a string s = str(n) so len(s) immediately gives the number of digits.",
        "Raise each digit int(d) to the power len(s) using the ** operator.",
        "Sum those powered values and compare against the original integer n.",
      ],
    },
    {
      id: "py-gcd-lcm",
      title: "19. GCD and LCM of Two Numbers",
      difficulty: "Intermediate",
      concept: "Euclidean Algorithm in Python",
      description: "Write a Python program that reads two positive integers and prints their GCD and LCM separated by a space.",
      sampleInput: "12 18",
      sampleOutput: "6 36",
      starterCode: `a, b = map(int, input().split())

# Compute GCD and LCM of a and b
`,
      indirectHints: [
        "Use the Euclidean algorithm with tuple assignment: while y: x, y = y, x % y.",
        "Once x holds the GCD, compute LCM using integer division: (a * b) // x.",
        "Print both values on the same line separated by a space.",
      ],
    },
    {
      id: "py-list-rotation",
      title: "20. Rotate List Left by K Positions",
      difficulty: "Intermediate",
      concept: "List Slicing & Modulo Wrap-Around",
      description: "Write a Python program that reads space-separated integers on line 1 and an integer K on line 2, and prints the list rotated left by K positions.",
      sampleInput: "1 2 3 4 5\n2",
      sampleOutput: "3 4 5 1 2",
      starterCode: `nums = list(map(int, input().split()))
k = int(input())

# Rotate nums left by k positions
`,
      indirectHints: [
        "What if K is larger than the length of the list? Normalize K using k = k % len(nums).",
        "A left rotation by k moves the first k elements to the end: nums[k:] + nums[:k].",
        "Handle an empty list safely so len(nums) doesn't cause ZeroDivisionError.",
      ],
    },
    {
      id: "py-missing-number",
      title: "21. Find Missing Number from 1 to N",
      difficulty: "Beginner",
      concept: "Arithmetic Series Formula & sum()",
      description: "Given N - 1 distinct integers from the range 1 to N separated by spaces, find and print the single missing number.",
      sampleInput: "1 2 4 5 6",
      sampleOutput: "3",
      starterCode: `nums = list(map(int, input().split()))

# Find the missing integer in range 1..N
`,
      indirectHints: [
        "Since one number is missing, N equals len(nums) + 1.",
        "The expected sum of all integers from 1 to N is N * (N + 1) // 2.",
        "Subtract sum(nums) from the expected sum to reveal the missing value.",
      ],
    },
    {
      id: "py-count-words",
      title: "22. Word Frequency in a Sentence",
      difficulty: "Intermediate",
      concept: "String Normalization & Dictionary Counting",
      description: "Write a Python program that reads a sentence, converts words to lowercase, and prints each unique word and its count as 'word=count' in order of appearance.",
      sampleInput: "Code fast and code clean",
      sampleOutput: "code=2 fast=1 and=1 clean=1",
      starterCode: `sentence = input()

# Count word frequencies (case-insensitive)
`,
      indirectHints: [
        "Convert the entire input string with .lower() before calling .split().",
        "Count each word using a dictionary: counts[w] = counts.get(w, 0) + 1.",
        "Format the output items as f'{w}={c}' joined by spaces.",
      ],
    },
    {
      id: "py-matrix-transpose",
      title: "23. Transpose a 2D Matrix",
      difficulty: "Intermediate",
      concept: "Nested Lists & zip(*matrix)",
      description: "Write a Python program that reads R and C on line 1 followed by R rows of C integers, and prints the transposed matrix.",
      sampleInput: "2 3\n1 2 3\n4 5 6",
      sampleOutput: "1 4\n2 5\n3 6",
      starterCode: `r, c = map(int, input().split())
matrix = [list(map(int, input().split())) for _ in range(r)]

# Print the transpose of matrix
`,
      indirectHints: [
        "You can build column j by collecting [matrix[i][j] for i in range(r)] for each j in range(c).",
        "Alternatively, zip(*matrix) pairs up elements column by column in Python.",
        "Print each transposed row using print(*row).",
      ],
    },
    {
      id: "py-valid-parentheses",
      title: "24. Balanced Brackets Checker",
      difficulty: "Advanced",
      concept: "Stack (List append/pop) & Dictionary Mapping",
      description: "Write a Python program that reads a string containing only '(', ')', '{', '}', '[' and ']', and prints 'Balanced' if properly nested, else 'Not Balanced'.",
      sampleInput: "{[()]}",
      sampleOutput: "Balanced",
      starterCode: `s = input().strip()

# Check whether brackets in s are balanced
`,
      indirectHints: [
        "Use a Python list as a stack: append opening brackets and pop when you encounter a closing bracket.",
        "Before popping, check that the stack is not empty and that the top element matches the expected opening bracket.",
        "At the end of the string, the stack must be completely empty for the brackets to be balanced.",
      ],
    },
    {
      id: "py-binary-search",
      title: "25. Binary Search on a Sorted List",
      difficulty: "Intermediate",
      concept: "Divide and Conquer & Two Pointers",
      description: "Given a sorted list of space-separated integers on line 1 and a target integer on line 2, print the 0-based index of target using Binary Search, or -1 if not found.",
      sampleInput: "3 8 15 23 42 56\n23",
      sampleOutput: "3",
      starterCode: `arr = list(map(int, input().split()))
target = int(input())

# Implement binary search to find target index
`,
      indirectHints: [
        "Maintain low = 0 and high = len(arr) - 1, looping while low <= high.",
        "Compute mid = (low + high) // 2 and compare arr[mid] with target.",
        "If arr[mid] < target, move low = mid + 1; if arr[mid] > target, move high = mid - 1.",
      ],
    },
    {
      id: "py-flatten-list",
      title: "26. Merge Two Sorted Lists",
      difficulty: "Intermediate",
      concept: "Two-Pointer Merging Algorithm",
      description: "Write a Python program that reads two sorted lists of space-separated integers on separate lines and prints a single merged sorted list.",
      sampleInput: "1 4 7\n2 3 8 9",
      sampleOutput: "1 2 3 4 7 8 9",
      starterCode: `list1 = list(map(int, input().split()))
list2 = list(map(int, input().split()))

# Merge list1 and list2 in sorted order
`,
      indirectHints: [
        "Use two index pointers i = 0 and j = 0 to compare list1[i] and list2[j].",
        "Append the smaller element to a result list and advance that pointer.",
        "After one list finishes, extend the result with any remaining elements from the other list.",
      ],
    },
    {
      id: "py-longest-word",
      title: "27. Find the Longest Word",
      difficulty: "Beginner",
      concept: "String Splitting & max(..., key=len)",
      description: "Write a Python program that reads a sentence and prints the longest word. If there is a tie, print the first longest word.",
      sampleInput: "Python makes problem solving enjoyable",
      sampleOutput: "enjoyable",
      starterCode: `sentence = input()

# Find and print the longest word
`,
      indirectHints: [
        "Split the sentence into individual words using sentence.split().",
        "Track the longest word seen so far by comparing len(word) > len(longest).",
        "Using strictly greater (>) ensures the first word wins in case of a length tie.",
      ],
    },
    {
      id: "py-prime-range",
      title: "28. All Prime Numbers Up to N",
      difficulty: "Intermediate",
      concept: "Helper Functions & Filtering",
      description: "Write a Python program that reads an integer N (N >= 2) and prints all prime numbers from 2 to N separated by spaces.",
      sampleInput: "15",
      sampleOutput: "2 3 5 7 11 13",
      starterCode: `n = int(input())

# Print all prime numbers from 2 up to n
`,
      indirectHints: [
        "Write a small helper function is_prime(num) that returns True if num is prime and False otherwise.",
        "Test every integer from 2 to n + 1 using your helper function.",
        "Print all prime numbers on a single line separated by spaces.",
      ],
    },
    {
      id: "py-caesar-cipher",
      title: "29. Caesar Cipher Encoder",
      difficulty: "Advanced",
      concept: "ASCII Arithmetic (ord / chr) & Modulo 26",
      description: "Write a Python program that reads a lowercase word on line 1 and an integer shift K on line 2, and prints the word with each letter shifted forward by K positions (wrapping z to a).",
      sampleInput: "xyz\n3",
      sampleOutput: "abc",
      starterCode: `text = input().strip()
k = int(input())

# Shift each lowercase letter by k positions
`,
      indirectHints: [
        "ord(ch) - ord('a') converts a lowercase letter 'a'..'z' into an index 0..25.",
        "Add k and take % 26 to wrap past 'z' back around to 'a'.",
        "Convert the shifted index back to a character with chr(shifted + ord('a')).",
      ],
    },
    {
      id: "py-recursive-power",
      title: "30. Fast Exponentiation Using Recursion",
      difficulty: "Advanced",
      concept: "Recursion & Divide-and-Conquer",
      description: "Write a Python program with a recursive function power(base, exp) that computes base^exp for a non-negative integer exponent without using ** or pow().",
      sampleInput: "3 4",
      sampleOutput: "81",
      starterCode: `def power(base, exp):
    # Compute base^exp recursively
    pass

b, e = map(int, input().split())
print(power(b, e))
`,
      indirectHints: [
        "What is the base case when exp == 0? Return 1.",
        "For even exponents, half = power(base, exp // 2) lets you return half * half.",
        "For odd exponents, return base * power(base, exp - 1).",
      ],
    },
  ],
};
