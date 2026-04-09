import { Exam } from "@/types/exam";

export const DUMMY_EXAM: Exam = {
  id: "exam-001",
  title: "Web Development Fundamentals — Midterm",
  durationSeconds: 30 * 60, // 30 minutes
  questions: [
    {
      id: "q1",
      type: "mcq",
      text: "Which HTTP method is typically used to retrieve data from a server without modifying it?",
      marks: 5,
      options: [
        { id: "q1a", text: "POST" },
        { id: "q1b", text: "GET" },
        { id: "q1c", text: "PUT" },
        { id: "q1d", text: "DELETE" },
      ],
    },
    {
      id: "q2",
      type: "mcq",
      text: "Which of the following is NOT a JavaScript framework or library?",
      marks: 5,
      options: [
        { id: "q2a", text: "React" },
        { id: "q2b", text: "Angular" },
        { id: "q2c", text: "Django" },
        { id: "q2d", text: "Vue" },
      ],
    },
    {
      id: "q3",
      type: "written",
      text: "Explain the difference between synchronous and asynchronous programming in JavaScript. Provide an example of each.",
      marks: 15,
    },
    {
      id: "q4",
      type: "mcq",
      text: "What does CSS stand for?",
      marks: 5,
      options: [
        { id: "q4a", text: "Computer Style Sheets" },
        { id: "q4b", text: "Creative Style Syntax" },
        { id: "q4c", text: "Cascading Style Sheets" },
        { id: "q4d", text: "Colorful Style Sheets" },
      ],
    },
    {
      id: "q5",
      type: "written",
      text: "What is the purpose of a REST API? Describe at least three key principles of RESTful architecture.",
      marks: 20,
    },
    {
      id: "q6",
      type: "mcq",
      text: "Which SQL clause is used to filter records?",
      marks: 5,
      options: [
        { id: "q6a", text: "ORDER BY" },
        { id: "q6b", text: "GROUP BY" },
        { id: "q6c", text: "WHERE" },
        { id: "q6d", text: "HAVING" },
      ],
    },
    {
      id: "q7",
      type: "written",
      text: "Describe the concept of 'state management' in frontend applications. Why is it important and what problems does it solve?",
      marks: 20,
    },
  ],
};