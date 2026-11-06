export type PatientFormValues = {
	firstName: string;
	lastName: string;
	age: string;
	weight: string;
};

export type PatientFormErrors = Record<keyof PatientFormValues, string>;

export const emptyPatientErrors = (): PatientFormErrors => ({
	firstName: "",
	lastName: "",
	age: "",
	weight: "",
});

const namePattern = /^[\p{L}\p{M}]+(?:[ '\u2019-][\p{L}\p{M}]+)*$/u;

export function validatePatient(values: PatientFormValues): PatientFormErrors {
	const errors = emptyPatientErrors();

	const firstName = values.firstName.trim();
	const lastName = values.lastName.trim();
	const age = values.age.trim();
	const weight = values.weight.trim();

	// FIRST NAME VALIDATION
	if (!firstName) {
		errors.firstName = "First name is required.";
	} else if (firstName.length > 50) {
		errors.firstName = "First name must be 50 characters or fewer.";
	} else if (!namePattern.test(firstName)) {
		errors.firstName =
			"First name can contain only letters, spaces, hyphens and apostrophes.";
	}

	// LAST NAME VALIDATION
	if (!lastName) {
		errors.lastName = "Last name is required.";
	} else if (lastName.length > 50) {
		errors.lastName = "Last name must be 50 characters or fewer.";
	} else if (!namePattern.test(lastName)) {
		errors.lastName =
			"Last name can contain only letters, spaces, hyphens and apostrophes.";
	}

	// AGE VALIDATION
	if (!age) {
		errors.age = "Age is required.";
	} else {
		const numericAge = Number(age);

		if (!Number.isInteger(numericAge) || numericAge < 1 || numericAge > 120) {
			errors.age = "Age must be a whole number between 1 and 120.";
		}
	}

	// WEIGHT VALIDATION
	if (!weight) {
		errors.weight = "Weight is required.";
	} else {
		const numericWeight = Number(weight);

		if (!Number.isFinite(numericWeight) || numericWeight <= 0) {
			errors.weight = "Weight must be greater than zero.";
		}
	}

	return errors;
}

export function hasValidationErrors(errors: PatientFormErrors): boolean {
	return Object.values(errors).some(Boolean);
}
