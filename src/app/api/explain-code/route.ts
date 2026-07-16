import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const { code, language, context, style } = await request.json();

    if (!code) {
      return NextResponse.json({ error: 'Missing code parameter' }, { status: 400 });
    }

    const explanationStyle = style || 'simple';
    const lang = language || 'code';

    const instructions = {
      simple: 'Explain this code simply as if to a beginner. Focus on what it does in plain language.',
      detailed: 'Provide a detailed explanation including concepts, patterns, and how each part works.',
      analogies: 'Explain this code using real-world analogies and metaphors.',
      practical: 'Explain what this code does, why it\'s written this way, and how to use/modify it.',
    };

    const instruction = instructions[explanationStyle as keyof typeof instructions] || instructions.simple;

    const explanation = generateLocalExplanation(code, lang, instruction);

    return NextResponse.json({
      language: lang,
      style: explanationStyle,
      explanation: explanation.explanation,
      keyConcepts: explanation.keyConcepts,
      complexity: explanation.complexity,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to explain code' }, { status: 500 });
  }
}

function generateLocalExplanation(code: string, language: string, instruction: string) {
  const lines = code.split('\n');
  const lineCount = lines.length;
  const hasFunction = code.includes('function') || code.includes('=>') || code.includes('def ');
  const hasClass = code.includes('class ');
  const hasImport = code.includes('import') || code.includes('require');
  const hasLoop = code.includes('for ') || code.includes('while ');
  const hasConditional = code.includes('if ') || code.includes('else ');
  const hasAssignment = code.includes('const ') || code.includes('let ') || code.includes('var ') || code.includes('==');

  let complexity = 'beginner';
  let explanation = '';
  const keyConcepts: string[] = [];

  if (hasClass && hasFunction && hasImport) {
    complexity = 'advanced';
  } else if (hasFunction && (hasLoop || hasConditional)) {
    complexity = 'intermediate';
  }

  explanation = `This ${language} code snippet (${lineCount} lines) ${instruction.toLowerCase()}\n\n`;

  if (hasImport) {
    explanation += 'It imports external dependencies or modules to use their functionality.\n';
    keyConcepts.push('Module imports');
  }

  if (hasFunction) {
    explanation += 'It defines a function that encapsulates reusable logic.\n';
    keyConcepts.push('Function definition');
  }

  if (hasClass) {
    explanation += 'It defines a class, which is a blueprint for creating objects with shared properties and methods.\n';
    keyConcepts.push('Class-based OOP');
  }

  if (hasLoop) {
    explanation += 'It uses loops to iterate over data or repeat operations efficiently.\n';
    keyConcepts.push('Loop iteration');
  }

  if (hasConditional) {
    explanation += 'It uses conditionals (if/else) to make decisions based on runtime conditions.\n';
    keyConcepts.push('Conditional logic');
  }

  if (hasAssignment) {
    explanation += 'It declares variables/constants to store and manipulate data.\n';
    keyConcepts.push('Variable declaration');
  }

  if (!explanation.includes('The code')) {
    explanation += `This code appears to be a ${language} snippet that performs a specific task. To understand it better, look for the main function or entry point.`;
  }

  return {
    explanation,
    keyConcepts: [...new Set(keyConcepts)],
    complexity,
  };
}

export const maxDuration = 30;