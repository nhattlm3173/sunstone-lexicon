'use client';

import * as React from 'react';
import { cn } from 'cn';
import { Slot } from 'radix-ui';
import {
  Controller,
  FormProvider,
  type ControllerFieldState,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
  type SubmitErrorHandler,
  type SubmitHandler,
  type UseFormReturn,
} from 'react-hook-form';

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field';
import { FormElement } from '@/components/ui/form-element';

/**
 * TFieldValues types raw control values, TContext is optional resolver context,
 * and TTransformedValues types the validated value delivered to onSubmit. Input
 * and output are identical unless the schema coerces or transforms a value.
 */
export type FormProps<
  TFieldValues extends FieldValues,
  TContext = unknown,
  TTransformedValues = TFieldValues,
> = Omit<React.ComponentPropsWithoutRef<'form'>, 'onInvalid' | 'onSubmit'> & {
  form: UseFormReturn<TFieldValues, TContext, TTransformedValues>;
  onInvalid?: SubmitErrorHandler<TFieldValues>;
  onSubmit: SubmitHandler<TTransformedValues>;
};

/**
 * Owns one RHF provider and one semantic native form element. Feature code
 * owns useForm so it can control its schema, defaults, reset behavior, and
 * input-to-output type transformation.
 */
function Form<
  TFieldValues extends FieldValues,
  TContext = unknown,
  TTransformedValues = TFieldValues,
>({
  children,
  form,
  onInvalid,
  onSubmit,
  ...formProps
}: FormProps<TFieldValues, TContext, TTransformedValues>) {
  const { handleSubmit } = form;

  // Bridge the native submit event to RHF validation and typed callbacks.
  const handleFormSubmit = React.useCallback(
    (event: React.SubmitEvent<HTMLFormElement>) => {
      void handleSubmit(onSubmit, onInvalid)(event);
    },
    [handleSubmit, onInvalid, onSubmit],
  );

  return (
    <FormProvider {...form}>
      <FormElement {...formProps} onSubmit={handleFormSubmit}>
        {children}
      </FormElement>
    </FormProvider>
  );
}

/**
 * Shares the current field name with the composable field helpers below.
 */
type FormFieldContextValue<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = {
  name: TName;
};

// The field name is needed by consumers such as useFormField.
const FormFieldContext = React.createContext<FormFieldContextValue | null>(
  null,
);

// Controller is the source of truth for state that belongs to this field.
const FormFieldStateContext = React.createContext<ControllerFieldState | null>(
  null,
);

/**
 * Extends RHF's Controller props with an explicit, non-null control instance.
 * This gives TypeScript enough information to infer the form shape and ensure
 * that name is a valid FieldPath at the call site.
 */
type FormFieldProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues,
> = ControllerProps<TFieldValues, TName, TTransformedValues> & {
  /**
   * RHF can resolve control from FormProvider at runtime, but requiring it here
   * lets TypeScript infer the form shape and validate the field name at the
   * call site.
   */
  control: NonNullable<
    ControllerProps<TFieldValues, TName, TTransformedValues>['control']
  >;
};

/**
 * Reuse the first argument of Controller's render callback instead of
 * duplicating RHF's field, fieldState, and formState type definitions.
 */
type FormFieldControllerRenderArgs<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues,
> = Parameters<
  ControllerProps<TFieldValues, TName, TTransformedValues>['render']
>[0];

/**
 * Bridges RHF's Controller render props into the local contexts consumed by
 * FormItem, FormControl, and FormMessage.
 */
function FormField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues,
>(props: FormFieldProps<TFieldValues, TName, TTransformedValues>) {
  const { render, ...controllerProps } = props;

  // Publish only the state for this Controller instance to nested helpers.
  const renderController = React.useCallback(
    (
      controllerRenderProps: FormFieldControllerRenderArgs<
        TFieldValues,
        TName,
        TTransformedValues
      >,
    ) => (
      <FormFieldStateContext.Provider value={controllerRenderProps.fieldState}>
        {render(controllerRenderProps)}
      </FormFieldStateContext.Provider>
    ),
    [render],
  );

  return (
    <FormFieldContext.Provider value={{ name: controllerProps.name }}>
      <Controller {...controllerProps} render={renderController} />
    </FormFieldContext.Provider>
  );
}

/**
 * Stores the generated IDs and whether their linked description and message
 * are currently rendered, so generated aria-describedby entries only reference
 * nodes that exist in the DOM.
 */
type FormItemContextValue = {
  formDescriptionId: string;
  formItemId: string;
  formMessageId: string;
  hasDescription: boolean;
  hasMessage: boolean;
  id: string;
  setHasDescription: React.Dispatch<React.SetStateAction<boolean>>;
  setHasMessage: React.Dispatch<React.SetStateAction<boolean>>;
};

const FormItemContext = React.createContext<FormItemContextValue | null>(null);

/** Returns the field name, or fails early when the helpers are miscomposed. */
function useFormFieldContext() {
  const fieldContext = React.useContext(FormFieldContext);

  if (!fieldContext) {
    throw new Error('Form field helpers must be used inside FormField.');
  }

  return fieldContext;
}

/** Returns Controller state for the current field. */
function useFormFieldStateContext() {
  const fieldState = React.useContext(FormFieldStateContext);

  if (!fieldState) {
    throw new Error('Form field helpers must be used inside FormField.');
  }

  return fieldState;
}

/** Returns the IDs shared by one FormItem and its child helpers. */
function useFormItemContext() {
  const itemContext = React.useContext(FormItemContext);

  if (!itemContext) {
    throw new Error('Form item helpers must be used inside FormItem.');
  }

  return itemContext;
}

/**
 * Tracks whether an accessible description or error message is mounted. The
 * cleanup removes its ID from aria-describedby when that element unmounts.
 */
function useFormItemPresence(
  setPresence: React.Dispatch<React.SetStateAction<boolean>>,
  isPresent = true,
) {
  React.useLayoutEffect(() => {
    setPresence(isPresent);

    return () => {
      setPresence(false);
    };
  }, [isPresent, setPresence]);
}

/**
 * Combines the field name, Controller state, and accessibility IDs for custom
 * field components that need all three pieces of information.
 */
function useFormField() {
  const fieldContext = useFormFieldContext();
  const fieldState = useFormFieldStateContext();
  const itemContext = useFormItemContext();

  return {
    id: itemContext.id,
    name: fieldContext.name,
    formItemId: itemContext.formItemId,
    formDescriptionId: itemContext.formDescriptionId,
    formMessageId: itemContext.formMessageId,
    ...fieldState,
  };
}

/**
 * Creates a unique accessibility namespace for one field item and shares it
 * with the label, control, description, and validation message.
 */
function FormItem(props: React.ComponentProps<typeof Field>) {
  const id = React.useId();
  const [hasDescription, setHasDescription] = React.useState(false);
  const [hasMessage, setHasMessage] = React.useState(false);
  const value = React.useMemo(
    () => ({
      formDescriptionId: `${id}-form-item-description`,
      formItemId: `${id}-form-item`,
      formMessageId: `${id}-form-item-message`,
      hasDescription,
      hasMessage,
      id,
      setHasDescription,
      setHasMessage,
    }),
    [hasDescription, hasMessage, id],
  );

  return (
    <FormItemContext.Provider value={value}>
      <FormItemContent {...props} />
    </FormItemContext.Provider>
  );
}

/** Applies the RHF invalid state to the underlying visual field wrapper. */
function FormItemContent({
  className,
  ...props
}: React.ComponentProps<typeof Field>) {
  const { invalid } = useFormFieldStateContext();

  return (
    <Field
      {...props}
      className={cn(
        '[&[data-orientation=vertical]>[data-slot=field-label]:not(.sr-only):not(:has(>[data-slot=field]))]:w-fit',
        className,
      )}
      data-invalid={invalid}
    />
  );
}

/** Connects the visible label to the ID assigned by FormControl. */
function FormLabel({ ...props }: React.ComponentProps<typeof FieldLabel>) {
  const { formItemId } = useFormItemContext();

  return <FieldLabel {...props} htmlFor={formItemId} />;
}

/**
 * Uses Radix Slot to add the generated ID and ARIA attributes to the actual
 * input child without imposing a specific input component.
 */
function FormControl({ ...props }: React.ComponentProps<typeof Slot.Root>) {
  const { invalid } = useFormFieldStateContext();
  const {
    formDescriptionId,
    formItemId,
    formMessageId,
    hasDescription,
    hasMessage,
  } = useFormItemContext();
  const describedBy =
    [
      props['aria-describedby'],
      hasDescription ? formDescriptionId : undefined,
      hasMessage ? formMessageId : undefined,
    ]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <Slot.Root
      {...props}
      aria-describedby={describedBy}
      aria-invalid={invalid}
      id={formItemId}
    />
  );
}

/** Renders helper text and registers its ID with the related control. */
function FormDescription({
  ...props
}: React.ComponentProps<typeof FieldDescription>) {
  const { formDescriptionId, setHasDescription } = useFormItemContext();

  useFormItemPresence(setHasDescription);

  return <FieldDescription {...props} id={formDescriptionId} />;
}

/**
 * Prefers the current RHF validation error and otherwise renders the supplied
 * fallback content. Its presence controls the control's aria-describedby.
 */
function FormMessage({
  children,
  ...props
}: Omit<React.ComponentProps<typeof FieldError>, 'errors'>) {
  const { error } = useFormFieldStateContext();
  const { formMessageId, setHasMessage } = useFormItemContext();
  const body = error?.message ?? children;

  useFormItemPresence(setHasMessage, Boolean(body));

  return (
    <FieldError {...props} id={formMessageId}>
      {body}
    </FieldError>
  );
}

export {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useFormField,
};
