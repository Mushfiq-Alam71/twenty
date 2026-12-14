import { useEffect } from 'react';

import { recordStoreFamilyState } from '@/object-record/record-store/states/recordStoreFamilyState';
import { mergePartialRecordIntoRecord } from '@/object-record/record-store/utils/mergePartialRecordIntoRecord';
import { type ObjectRecord } from '@/object-record/types/ObjectRecord';
import { useStore } from 'jotai';
import { isDefined } from 'twenty-shared/utils';
import { isDeeplyEqual } from '~/utils/isDeeplyEqual';

export const RecordShowPageResourceEffect = ({
  loading,
  record,
  recordId,
}: {
  loading: boolean;
  record: ObjectRecord | undefined;
  recordId: string;
}) => {
  const store = useStore();

  useEffect(() => {
    if (loading) {
      return;
    }

    const recordAtom = recordStoreFamilyState.atomFamily(recordId);
    const previousRecord = store.get(recordAtom);

    if (!isDefined(record)) {
      if (isDefined(previousRecord)) {
        store.set(recordAtom, null);
      }
      return;
    }

    // The show page loads relations with identifier fields only, so replacing
    // the record would drop richer nested fields other views already loaded.
    const mergedRecord = isDefined(previousRecord)
      ? mergePartialRecordIntoRecord({
          currentRecord: previousRecord,
          partialRecord: record,
        })
      : record;

    if (!isDeeplyEqual(previousRecord, mergedRecord)) {
      store.set(recordAtom, mergedRecord);
    }
  }, [loading, record, recordId, store]);

  return null;
};
