import { type ObjectRecord } from '@/object-record/types/ObjectRecord';
import { isNonEmptyString, isUndefined } from '@sniptt/guards';
import { isPlainObject } from 'twenty-shared/utils';

const mergeRecordValue = ({
  currentValue,
  partialValue,
}: {
  currentValue: unknown;
  partialValue: unknown;
}): unknown => {
  if (isUndefined(partialValue)) {
    return currentValue;
  }

  if (Array.isArray(currentValue) && Array.isArray(partialValue)) {
    const currentRecordById = new Map(
      currentValue
        .filter(
          (item): item is ObjectRecord =>
            isPlainObject(item) && isNonEmptyString(item.id),
        )
        .map((item) => [item.id, item]),
    );

    // The partial list decides which related records exist; fields it did
    // not load are kept from the matching record already in the store.
    return partialValue.map((item) =>
      isPlainObject(item) &&
      isNonEmptyString(item.id) &&
      currentRecordById.has(item.id)
        ? mergeRecordValue({
            currentValue: currentRecordById.get(item.id),
            partialValue: item,
          })
        : item,
    );
  }

  if (isPlainObject(currentValue) && isPlainObject(partialValue)) {
    const keys = [
      ...new Set([
        ...Object.keys(currentValue),
        ...Object.keys(partialValue),
      ]),
    ];

    return Object.fromEntries(
      keys.map((key) => [
        key,
        mergeRecordValue({
          currentValue: currentValue[key],
          partialValue: partialValue[key],
        }),
      ]),
    );
  }

  return partialValue;
};

export const mergePartialRecordIntoRecord = ({
  currentRecord,
  partialRecord,
}: {
  currentRecord: ObjectRecord;
  partialRecord: Partial<ObjectRecord>;
}): ObjectRecord =>
  mergeRecordValue({
    currentValue: currentRecord,
    partialValue: partialRecord,
  }) as ObjectRecord;
