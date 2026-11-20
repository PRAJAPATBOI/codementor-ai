export const QUESTIONS = {
  c: [
    {
      id: "c-even-odd",
      title: "1. Even or Odd Number",
      difficulty: "Beginner",
      concept: "Modulo Operator & Conditional Statements (if-else)",
      description:
        "Write a C program that reads an integer from the user and prints 'Even' if the number is divisible by 2, otherwise prints 'Odd'.",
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
      description:
        "Write a C program that takes a positive integer N and prints the sum of all numbers from 1 to N.",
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
      description:
        "Write a C program to compute and print the factorial of a non-negative integer N (N!). Remember that 0! is 1.",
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
        "Factorials grow very fast—notice why fact is declared as long long instead of int.",
      ],
    },
  ],
  python: [
    {
      id: "py-even-odd",
      title: "1. Even or Odd Number",
      difficulty: "Beginner",
      concept: "Type Casting (int), Modulo (%) & Indentation",
      description:
        "Write a Python program that takes an integer input from the user and prints 'Even' if it is divisible by 2, otherwise prints 'Odd'.",
      sampleInput: "8",
      sampleOutput: "Even",
      starterCode: `# Read an integer from the user
num = int(input())

# Check if num is even or odd
`,
      indirectHints: [
        "input() in Python always returns text (a string). Make sure it is converted to an integer before doing math.",
        "How do you check the remainder after dividing by 2 in Python? Remember to end your if and else lines with a colon (:).",
        "Check your indentation—statements inside an if or else block must be indented consistently (usually 4 spaces).",
      ],
    },
    {
      id: "py-vowel-count",
      title: "2. Count Vowels in a String",
      difficulty: "Beginner",
      concept: "String Iteration & Membership Operator (in)",
      description:
        "Write a Python program that reads a word or sentence and prints the total number of vowels (a, e, i, o, u — both uppercase and lowercase).",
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
      description:
        "Given a list of space-separated integers, find and print the largest number without using Python's built-in max() function.",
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
  ],
};