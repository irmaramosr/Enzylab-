import React, { useState } from 'react';
import { QUIZ_QUESTIONS } from '../data/enzymePresets';
import { CheckCircle2, XCircle, RotateCcw, Send, Award, HelpCircle, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

export const QuizSection: React.FC = () => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isGraded, setIsGraded] = useState<boolean>(false);

  const handleSelect = (qId: number, optIdx: number) => {
    if (isGraded) return; // Freeze after grading
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const handleGrade = () => {
    setIsGraded(true);

    // Calculate score
    let correctCount = 0;
    QUIZ_QUESTIONS.forEach((q) => {
      if (selectedAnswers[q.id] === q.answer) {
        correctCount++;
      }
    });

    if (correctCount === QUIZ_QUESTIONS.length) {
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setIsGraded(false);
  };

  // Calculate stats
  let correctCount = 0;
  if (isGraded) {
    QUIZ_QUESTIONS.forEach((q) => {
      if (selectedAnswers[q.id] === q.answer) correctCount++;
    });
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-950/80 border border-slate-800/90 rounded-2xl p-6 shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-xs font-semibold tracking-wider text-emerald-400 uppercase font-mono flex items-center gap-1.5">
            <Award className="w-4 h-4" /> Evaluación Universitaria
          </span>
          <h2 className="text-2xl font-bold text-white mt-1 font-serif">
            Comprobación de Conceptos Cinéticos
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Diseñado para consolidar los fundamentos de Michaelis-Menten, linealizaciones y farmacología catalítica.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleReset}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar
          </button>
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-5">
        {QUIZ_QUESTIONS.map((q, idx) => {
          const selectedOpt = selectedAnswers[q.id];
          const isCorrect = selectedOpt === q.answer;

          return (
            <div
              key={q.id}
              className={`bg-slate-950/70 border rounded-2xl p-5 sm:p-6 transition-all shadow-xl ${
                isGraded
                  ? isCorrect
                    ? 'border-emerald-500/40 bg-emerald-950/10'
                    : 'border-red-500/40 bg-red-950/10'
                  : 'border-slate-800/90 hover:border-slate-700/80'
              }`}
            >
              {/* Question Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3.5 border-b border-slate-900 pb-3">
                <div className="flex items-start gap-2.5">
                  <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 w-6 h-6 rounded-lg flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                    {q.question}
                  </h3>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 pl-8 sm:pl-0">
                  <span className="text-[10px] font-mono bg-slate-900 text-slate-400 px-2 py-0.5 rounded border border-slate-800">
                    {q.category}
                  </span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                      q.difficulty === 'Fácil'
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : q.difficulty === 'Intermedio'
                        ? 'bg-amber-500/10 text-amber-400'
                        : 'bg-rose-500/10 text-rose-400'
                    }`}
                  >
                    {q.difficulty}
                  </span>
                </div>
              </div>

              {/* Options */}
              <div className="space-y-2.5 pl-0 sm:pl-8">
                {q.options.map((opt, optIdx) => {
                  const isSelected = selectedOpt === optIdx;
                  const isAnswer = q.answer === optIdx;

                  let optClass = 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-900 hover:border-slate-700';

                  if (isGraded) {
                    if (isAnswer) {
                      optClass = 'bg-emerald-950/40 border-emerald-500/60 text-emerald-200 font-semibold ring-1 ring-emerald-500/30';
                    } else if (isSelected && !isAnswer) {
                      optClass = 'bg-red-950/40 border-red-500/60 text-red-200 line-through';
                    } else {
                      optClass = 'bg-slate-900/30 border-slate-800/50 text-slate-500 opacity-60';
                    }
                  } else if (isSelected) {
                    optClass = 'bg-emerald-500/15 border-emerald-500 text-white font-semibold ring-1 ring-emerald-500/40 shadow-sm';
                  }

                  return (
                    <button
                      key={optIdx}
                      onClick={() => handleSelect(q.id, optIdx)}
                      className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition-all duration-150 flex items-start gap-3 cursor-pointer ${optClass}`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full border shrink-0 mt-0.5 flex items-center justify-center ${
                          isSelected
                            ? 'border-emerald-400 bg-emerald-500 text-slate-950 font-bold'
                            : 'border-slate-600 bg-slate-950'
                        }`}
                      >
                        {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />}
                      </div>
                      <span className="flex-grow">{opt}</span>

                      {isGraded && isAnswer && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 self-center" />
                      )}
                      {isGraded && isSelected && !isAnswer && (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0 self-center" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Rationale Feedback Box */}
              {isGraded && (
                <div
                  className={`mt-4 pl-0 sm:pl-8 animate-in fade-in duration-300`}
                >
                  <div
                    className={`p-3.5 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${
                      isCorrect
                        ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                        : 'bg-rose-950/30 border-rose-500/40 text-rose-200'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <HelpCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <strong className="block mb-1 font-semibold">
                        {isCorrect ? '¡Correcto! Justificación Analítica:' : 'Respuesta Incorrecta. Explicación:'}
                      </strong>
                      <span>{q.rationale}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Submit / Action Bar */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 sticky bottom-4 z-40 backdrop-blur-md shadow-2xl flex flex-col sm:flex-row justify-between items-center gap-4">
        {!isGraded ? (
          <>
            <div className="text-xs text-slate-400 font-mono">
              Respondidas: <strong className="text-emerald-400">{Object.keys(selectedAnswers).length}</strong> de {QUIZ_QUESTIONS.length} preguntas
            </div>
            <button
              onClick={handleGrade}
              disabled={Object.keys(selectedAnswers).length === 0}
              className="w-full sm:w-auto bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs py-3 px-6 rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              Calificar Examen Ahora
            </button>
          </>
        ) : (
          <div className="w-full flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <div
                className={`w-14 h-14 rounded-full flex items-center justify-center border-4 text-lg font-extrabold font-mono ${
                  correctCount === QUIZ_QUESTIONS.length
                    ? 'border-emerald-500 text-emerald-400 bg-emerald-950/40 ring-4 ring-emerald-500/20'
                    : correctCount >= 4
                    ? 'border-amber-500 text-amber-400 bg-amber-950/40'
                    : 'border-rose-500 text-rose-400 bg-rose-950/40'
                }`}
              >
                {correctCount}/{QUIZ_QUESTIONS.length}
              </div>
              <div>
                <h4 className="text-base font-bold text-white font-serif">
                  {correctCount === QUIZ_QUESTIONS.length
                    ? '¡Sobresaliente! Nivel Experto'
                    : correctCount >= 4
                    ? 'Buen Desempeño Académico'
                    : 'Revisión Sugerida'}
                </h4>
                <p className="text-xs text-slate-400">
                  {correctCount === QUIZ_QUESTIONS.length
                    ? 'Has dominado a la perfección la cinética catalítica e inhibición molecular.'
                    : 'Puedes revisar las justificaciones detalladas en cada pregunta arriba.'}
                </p>
              </div>
            </div>

            <button
              onClick={handleReset}
              className="bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 font-semibold text-xs py-2.5 px-5 rounded-xl transition-all flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-emerald-400" />
              Presentar de Nuevo
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
