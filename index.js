const bodyForm = document.getElementById('bodyform');
const responseBox = document.getElementById('BresponseBox');
const btn = document.querySelector(".submit");

function calculateBodyShape(shoulders, bust, waist, hips) {
  const upperBody = Math.max(shoulders, bust);
  const waistToUpperDiff = upperBody - waist;
  const waistToHipsDiff = hips - waist;
  const upperToHipsDiff = Math.abs(upperBody - hips);

  if (waist > upperBody && waist > hips) {
    if (waist - upperBody >= 3 && waist - hips >= 3) {
      return "Diamond";
    }
    return "Apple (Oval)";
  }

  if (waistToUpperDiff >= 7 && waistToHipsDiff >= 7) {
    if (bust - hips >= 2) {
      return "Top Hourglass";
    }
    if (hips - bust >= 2) {
      return "Bottom Hourglass";
    }
    return "Hourglass";
  }

  if (hips - upperBody >= 3) {
    if (hips - waist >= 7) {
      return "Spoon";
    }
    return "Pear (Triangle)";
  }

  if (upperBody - hips >= 3) {
    return "Inverted Triangle";
  }

  if (upperToHipsDiff < 3 && waistToUpperDiff < 7 && waistToHipsDiff < 7) {
    return "Rectangle (Straight)";
  }

  return "Balanced / Custom Proportions";
}

if (bodyForm && responseBox) {
  bodyForm.addEventListener('submit', function (event) {
    event.preventDefault();

    const unit = document.getElementById('measurement-unit').value;
    const toCentimeters = value => unit === 'in' ? value * 2.54 : value;
    const shoulders = toCentimeters(Number(document.getElementById('shoulder').value));
    const bust = toCentimeters(Number(document.getElementById('bust').value));
    const waist = toCentimeters(Number(document.getElementById('waist').value));
    const hips = toCentimeters(Number(document.getElementById('hips').value));

    if ([shoulders, bust, waist, hips].some(Number.isNaN)) {
      responseBox.textContent = "Please enter valid measurements.";
      return;
    }

    const shape = calculateBodyShape(shoulders, bust, waist, hips);
    responseBox.textContent = `Your body shape is: ${shape}`;
  });
}


const faceForm = document.getElementById('faceform');
const FresponseBox = document.getElementById('FresponseBox');
function calculateFaceShape(faceLength,
  foreheadWidth,
  cheekboneWidth,
  jawlineWidth,
  isRound) {  
    // Helper: Evaluates if two dimensions are roughly identical within an 8% variance
  const isRoughlyEqual = (a, b, tolerance = 0.08) => {
    return Math.abs(a - b) / Math.max(a, b) <= tolerance;
  };

  // --- 1. VERTICAL LONG RELATIONSHIPS ---
  // "which face shapes have longer face length than width" 
  // (Width is traditionally evaluated at the cheekbones)

  const isLongerThanWidth = faceLength > cheekboneWidth && !isRoughlyEqual(faceLength, cheekboneWidth);

  // "which have longer face length than cheekbones"
  const isLongerThanCheekbones = faceLength > cheekboneWidth && !isRoughlyEqual(faceLength, cheekboneWidth);

  // "longer face length than forehead"
  const isLongerThanForehead = faceLength > foreheadWidth;

  // "longer face length than jawline" (L > J)
  const isLongerThanJawline = faceLength > jawlineWidth;

  // --- 2. HORIZONTAL PAIRWISE RELATIONSHIPS ---
  // "longer forehead than jawline" & "shorter forehead than jawline"
  const isForeheadLongerThanJawline = foreheadWidth > jawlineWidth && !isRoughlyEqual(foreheadWidth, jawlineWidth);
  const isForeheadShorterThanJawline = foreheadWidth < jawlineWidth && !isRoughlyEqual(foreheadWidth, jawlineWidth);

  // "longer forehead than cheekbones" (F > C) & "shorter forehead than cheekbones" (F < C)
  const isForeheadLongerThanCheekbones = foreheadWidth > cheekboneWidth && !isRoughlyEqual(foreheadWidth, cheekboneWidth);
  const isForeheadShorterThanCheekbones = foreheadWidth < cheekboneWidth && !isRoughlyEqual(foreheadWidth, cheekboneWidth);

  // "longer jawline than cheekbones" (J > C) & "shorter jawline than cheekbones"
  const isJawlineLongerThanCheekbones = jawlineWidth > cheekboneWidth && !isRoughlyEqual(jawlineWidth, cheekboneWidth);
  const isJawlineShorterThanCheekbones = jawlineWidth < cheekboneWidth && !isRoughlyEqual(jawlineWidth, cheekboneWidth);

  // --- 3. CLASSIFICATION ENGINE VIA RULE SETS ---

  // Check Square & Round (Equal ratios: Length is NOT longer than width/cheekbones)
   if (!isLongerThanWidth || isRoughlyEqual(faceLength, cheekboneWidth)) {
    if (
      isRoughlyEqual(foreheadWidth, jawlineWidth) && 
      isRoughlyEqual(foreheadWidth, cheekboneWidth) && 
      isRound
    ) {
      return "Round";
    }
    return "Square";
  }

  // Check Triangle/Pear (Distinct marker: Forehead is shorter than jawline, Jawline is longer than cheekbones)
  if (isForeheadShorterThanJawline && isJawlineLongerThanCheekbones) {
    return "Triangle (Pear)";
  }

  // Check Inverted Triangle (Distinct marker: Forehead is strictly longer than cheekbones, Jawline is shorter than cheekbones)
  if (isForeheadLongerThanCheekbones && isJawlineShorterThanCheekbones) {
    return "Inverted Triangle";
  }

  // Check Heart (Distinct marker: Forehead is longer than jawline, forehead and cheekbones are roughly equal/flat)
  if (isForeheadLongerThanJawline && isRoughlyEqual(foreheadWidth, cheekboneWidth)) {
    if (!isRound) return "Inverted Triangle"; 
    return "Heart";
  }

  // Check Diamond (Distinct marker: Forehead is shorter than cheekbones, Jawline is shorter than cheekbones, Forehead roughly equals Jawline)
  if (isForeheadShorterThanCheekbones && isJawlineShorterThanCheekbones && isRoughlyEqual(foreheadWidth, jawlineWidth)) {
    if (isRound) return "Oval";
    return "Diamond";
  }

  // Check Rectangle & Oblong (Notably elongated, straight sides: forehead, cheekbones and jawline are all roughly equal)
  if (
    faceLength / cheekboneWidth >= 1.35 && 
    isRoughlyEqual(foreheadWidth, cheekboneWidth) && 
    isRoughlyEqual(cheekboneWidth, jawlineWidth)
  ) {
    return isRound ? "Oblong" : "Rectangle";
  }

  // Oval Fallback (Longer face length than cheekbones/forehead/jawline, Forehead is longer than jawline, Forehead is shorter than cheekbones)
  if (isLongerThanCheekbones && isForeheadLongerThanJawline && isForeheadShorterThanCheekbones) {
    return "Oval";
  }

  return "Oval"; 
}
if(faceForm && FresponseBox) {
  const choiceGroups = faceForm.querySelectorAll('.radio-group[data-required="true"]');
  faceForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const unit = document.getElementById('measurement-unit').value;
    const toCentimeters = value => unit === 'in' ? value * 2.54 : value;
    const foreheadWidth = toCentimeters(Number(document.getElementById('foreheadWidth').value));
    const cheekboneWidth = toCentimeters(Number(document.getElementById('cheekboneWidth').value));
    const jawlineWidth = toCentimeters(Number(document.getElementById('jawlineWidth').value));
    const faceLength = toCentimeters(Number(document.getElementById('faceLength').value));
    const roundValue = document.querySelector('input[name="round"]:checked')?.value;
    const isRound = roundValue === "true";

    let completedCount = 0;
    choiceGroups.forEach(function(group) {
      const radioOption = group.querySelector('input:checked');
      if (radioOption !== null) {
        completedCount++;
      }
    });

    if ([foreheadWidth, cheekboneWidth, jawlineWidth, faceLength].some(val => Number.isNaN(val) || val <= 0)) {
      FresponseBox.textContent = "Please enter valid measurements.";
      return;
    }
    if (completedCount < choiceGroups.length) {
      FresponseBox.textContent = "Please answer all Yes/No and multiple-choice questions.";
      return;
    }

    const shape = calculateFaceShape(faceLength, foreheadWidth, cheekboneWidth, jawlineWidth, isRound);
    FresponseBox.textContent = `Your face shape is: ${shape}`;
  });
}

const hairForm = document.getElementById('hairform');
const HresponseBox = document.getElementById('HresponseBox');

function calculateHairProfile(type, thickness, density, porosity) {
  const t = String(type).trim().toUpperCase();
  const th = String(thickness).trim().toUpperCase();
  const d = String(density).trim().toUpperCase();
  const p = String(porosity).trim().toUpperCase();

  const rules = {
    type: {
    "1A": "Pin-straight and silky. Avoid all oils near roots; use lightweight volumizing sprays.",
    "1B": "Straight with light body. Use a gentle balancing shampoo and lightweight conditioner on ends.",
    "1C": "Straight with coarse texture. Use smoothing serums to tame subtle bends and humidity frizz.",
    "2A": "Loose, delicate 'S' waves. Use feather-light mousse; heavy gels will stretch waves flat.",
    "2B": "Defined mid-length waves. Scrunch with lightweight gel and diffuse to boost root volume.",
    "2C": "Thick, frizz-prone waves. Layer a light leave-in conditioner with a medium-hold gel.",
    "3A": "Loose, large curls. Use lightweight curl creams or gels to prevent frizz without losing bounce.",
    "3B": "Springy, marker-sized ringlets. Apply leave-in and strong-hold gel on soaking wet hair.",
    "3C": "Tight, pencil-sized corkscrews. Prioritize rich moisture, curl-defining creams, and minimal manipulation.",
    "4A": "Tight, defined 'S' coils. Seal moisture with lightweight creams and detangle gently with slip.",
    "4B": "Sharp 'Z'-angled coils with high shrinkage. Use rich creams and butter-based sealants to soften bends.",
    "4C": "Tightly packed coils with maximum shrinkage. Focus on deep hydration, protective styles, and heavy sealants."
    },
    thickness: {
      "FT": "Include lightweight proteins (rice/silk amino acids) for structure; avoid heavy oils.",
      "MT": "Maintain a 50/50 balance of moisturizing masks and occasional protein.",
      "CT": "Prioritize softening emollients and rich conditioners; avoid protein overload."
    },
    density: {
      "L": "Use coin-sized product amounts; blunt cuts create the illusion of fullness.",
      "M": "Apply products in 2-3 sections; soft layers add natural movement.",
      "H": "Work in 4-8 sections for even coverage; long layers help reduce bulk."
    },
    porosity: {
      "LP": "Use warm water or heat caps to open cuticles; stick to water-based humectants.",
      "MP": "Standard conditioners and light oils work effortlessly to maintain balance.",
      "HP": "Use thick creams, hydrolyzed proteins, and heavy oils/butters to seal cuticles."
    }
  };
  if (!rules.type[t] || !rules.thickness[th] || !rules.density[d] || !rules.porosity[p]) {
    throw new Error("Invalid input. Use Type (1A - 4C), Thickness (F/M/C), Density (L/M/H), and Porosity (L/M/H).");
  }
  return {
    hairCode: `${t} / ${th} / ${d} / ${p}`,
    baseCategory: `Type ${t.charAt(0)}`,
    recommendations: {
      stylingAndHold: rules.type[t],
      proteinAndSoftness: rules.thickness[th],
      amountAndCut: rules.density[d],
      formulaWeight: rules.porosity[p]
    }
  };
}
function getDominantAnswer(prefix, primaryInputName = null) {
  const checkedInputs = hairForm.querySelectorAll(`input[name^="${prefix}"]:checked`);
  const counts = {};
  let topValue = null;
  let maxCount = 0;

  checkedInputs.forEach(input => {
    const weight = (primaryInputName && input.name === primaryInputName) ? 2 : 1;
    const values = input.value.split(',').map(v => v.trim());

    values.forEach(val => {
      counts[val] = (counts[val] || 0) + weight;
      if (counts[val] > maxCount) {
        maxCount = counts[val];
        topValue = val;
      }
    });
  });

  return topValue;
}

if (hairForm && HresponseBox) {
  const choiceGroupsH = hairForm.querySelectorAll('.radio-group[data-required="true"]');
  hairForm.addEventListener('submit', function (event) {
    event.preventDefault();

  choiceGroupsH.forEach(function (group) {
  if (group.querySelector('input:checked') === null) {
    group.style.borderLeft = "3px solid red"; // Highlights unanswered question
    group.style.paddingLeft = "10px";
  } else {
    group.style.borderLeft = "none";
    group.style.paddingLeft = "0";
  }
});

    // Automatically collect all unique radio button group names in the form
    const allRadios = hairForm.querySelectorAll('input[type="radio"]');
    const uniqueGroups = new Set(Array.from(allRadios).map(r => r.name));
    const checkedCount = hairForm.querySelectorAll('input[type="radio"]:checked').length;

    if (checkedCount < uniqueGroups.size) {
      const missingCount = uniqueGroups.size - checkedCount;
      const message = `Please answer all questions before submitting. You have ${missingCount} unanswered question(s) (${checkedCount}/${uniqueGroups.size} completed).`;
      
      alert(message); // Pops up browser alert
      HresponseBox.textContent = message; // Also displays message in the response box
      return;
    }

    const type = getDominantAnswer('hairtype', 'hairtype1');
    const thickness = getDominantAnswer('hairthick');
    const density = getDominantAnswer('hairden');
    const porosity = getDominantAnswer('hairporo');

    try {
      const hairProfile = calculateHairProfile(type, thickness, density, porosity);
      HresponseBox.innerHTML = `
        <strong>Your Hair Profile: ${hairProfile.hairCode} (${hairProfile.baseCategory})</strong>
        <ul>
          <li><strong>Styling & Hold:</strong> ${hairProfile.recommendations.stylingAndHold}</li>
          <li><strong>Protein & Softness:</strong> ${hairProfile.recommendations.proteinAndSoftness}</li>
          <li><strong>Amount & Cut:</strong> ${hairProfile.recommendations.amountAndCut}</li>
          <li><strong>Formula Weight:</strong> ${hairProfile.recommendations.formulaWeight}</li>
        </ul>
      `;
    } catch (error) {
      HresponseBox.textContent = error.message;
    }
  });
}

const skinForm = document.getElementById('skinform');
const SresponseBox = document.getElementById('SresponseBox');

function calculateSkinProfile(skinTypeAnswers, toneScores, undertoneAnswers) {
  const typeLabels = {
    "A": "Dry",
    "B": "Oily",
    "C": "Combination",
    "D": "Normal"
  };

  const undertoneLabels = {
    "X": "Cool",
    "Y": "Warm",
    "Z": "Neutral"
  };

  const getDominantTrait = (answers, fallback) => {
    if (!Array.isArray(answers) || answers.length === 0) return fallback;
    const counts = answers.reduce((acc, val) => {
      acc[val] = (acc[val] || 0) + 1;
      return acc;
    }, {});
    return Object.keys(counts).reduce((a, b) => (counts[a] >= counts[b] ? a : b));
  };

  // 1. Skin Type + Sensitivity Flag
  const isSensitive = skinTypeAnswers.includes("E");
  const coreTypes = skinTypeAnswers.filter(ans => typeLabels[ans]);
  const primaryCode = getDominantTrait(coreTypes, "D");
  const primaryType = typeLabels[primaryCode] || "Normal";

  // 2. Surface Tone (0–28 points across 7 questions)
  const totalToneScore = toneScores.reduce((sum, pts) => sum + pts, 0);
  let fitzpatrick = {};

  if (totalToneScore <= 5) {
    fitzpatrick = { level: "Type I", label: "Very Fair" };
  } else if (totalToneScore <= 11) {
    fitzpatrick = { level: "Type II", label: "Fair" };
  } else if (totalToneScore <= 17) {
    fitzpatrick = { level: "Type III", label: "Medium" };
  } else if (totalToneScore <= 23) {
    fitzpatrick = { level: "Type IV", label: "Olive / Tan" };
  } else {
    fitzpatrick = { level: "Type V - VI", label: "Dark / Deep" };
  }

  // 3. Undertone
  const undertoneCode = getDominantTrait(undertoneAnswers, "Z");
  const undertone = undertoneLabels[undertoneCode] || "Neutral";

  return {
    skinType: isSensitive ? `${primaryType} (Sensitive)` : primaryType,
    skinTone: `${fitzpatrick.label} (${fitzpatrick.level})`,
    undertone: undertone,
    summary: `${fitzpatrick.label} (${fitzpatrick.level}) | ${undertone} undertone | ${isSensitive ? `${primaryType} (Sensitive)` : primaryType} skin`
  };
}

if (skinForm && SresponseBox) {
  const choiceGroupsS = skinForm.querySelectorAll('.radio-group[data-required="true"]');

  skinForm.addEventListener('submit', function (event) {
    event.preventDefault();

    choiceGroupsS.forEach(function (group) {
      if (group.querySelector('input:checked') === null) {
        group.style.borderLeft = "3px solid red";
        group.style.paddingLeft = "10px";
      } else {
        group.style.borderLeft = "none";
        group.style.paddingLeft = "0";
      }
    });

    const allRadios = skinForm.querySelectorAll('input[type="radio"]');
    const uniqueGroups = new Set(Array.from(allRadios).map(r => r.name));
    const checkedCount = skinForm.querySelectorAll('input[type="radio"]:checked').length;

    if (checkedCount < uniqueGroups.size) {
      const missingCount = uniqueGroups.size - checkedCount;
      const message = `Please answer all questions before submitting. You have ${missingCount} unanswered question(s) (${checkedCount}/${uniqueGroups.size} completed).`;

      alert(message);
      SresponseBox.textContent = message;
      return;
    }

    // Collect Skin Type answers (handles comma-separated values like "A, B, C, D")
    const skinTypeAnswers = [];
    skinForm.querySelectorAll('input[name^="skintype"]:checked').forEach(input => {
      input.value.split(',').map(v => v.trim()).forEach(val => skinTypeAnswers.push(val));
    });

    // Collect Skin Tone numeric scores (averages multi-value options like "1, 2, 3, 4")
    const toneScores = [];
    skinForm.querySelectorAll('input[name^="skintone"]:checked').forEach(input => {
      const nums = input.value.split(',').map(v => Number(v.trim()));
      const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
      toneScores.push(avg);
    });

    // Collect Undertone answers
    const undertoneAnswers = [];
    skinForm.querySelectorAll('input[name^="skinundertone"]:checked').forEach(input => {
      input.value.split(',').map(v => v.trim()).forEach(val => undertoneAnswers.push(val));
    });

    try {
      const skinProfile = calculateSkinProfile(skinTypeAnswers, toneScores, undertoneAnswers);
      SresponseBox.innerHTML = `
        <strong>Your Skin Profile: ${skinProfile.summary}</strong>
        <ul>
          <li><strong>Skin Type:</strong> ${skinProfile.skinType}</li>
          <li><strong>Surface Tone:</strong> ${skinProfile.skinTone}</li>
          <li><strong>Undertone:</strong> ${skinProfile.undertone}</li>
        </ul>
      `;
    } catch (error) {
      SresponseBox.textContent = error.message;
    }
  });
}